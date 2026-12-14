import { Router } from 'express'
import pool from '../database/db.js'
import requireAdmin from '../middlewares/requireAdmin.js'
import { sendReplyMail } from '../utils/mailer.js'
import {
  uploadImage,
  looksLikeImage,
  uploadProductImage,
  deleteProductImage,
  deleteImageFile,
  publicImageUrl,
} from '../utils/upload.js'

const router = Router()

// trim a text value (anything that is not text becomes empty)
const clean = (value) => (typeof value === 'string' ? value.trim() : '')

// Everything below needs the admin login
router.use(requireAdmin)

// GET /api/admin/me  -> lets the dashboard check "am I the admin?"
router.get('/me', (req, res) => {
  res.json({ email: req.admin.email })
})

// GET /api/admin/products  -> every product, including hidden ones
router.get('/products', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, short_text AS short, image_url AS image, sort_order, is_active
       FROM products ORDER BY sort_order, id`
    )
    res.json(rows.map((r) => ({ ...r, image: publicImageUrl(r.image), is_active: Boolean(r.is_active) })))
  } catch (err) {
    next(err)
  }
})

// PATCH /api/admin/products/:id/active  -> show / hide on the website
router.patch('/products/:id/active', async (req, res, next) => {
  try {
    if (typeof req.body.is_active !== 'boolean') {
      return res.status(400).json({ message: 'is_active must be true or false' })
    }
    const [result] = await pool.query('UPDATE products SET is_active = ? WHERE id = ?', [
      req.body.is_active ? 1 : 0,
      req.params.id,
    ])
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' })
    res.json({ id: req.params.id, is_active: req.body.is_active })
  } catch (err) {
    next(err)
  }
})

// ---- product form helpers (shared by add and edit) ----

// '["a", " ", "b"]' -> ["a", "b"]. Returns null when the text is not a list.
function parseTextList(text) {
  let list
  try {
    list = JSON.parse(text || '[]')
  } catch (err) {
    return null
  }
  if (!Array.isArray(list)) return null
  return list.map(clean).filter((item) => item !== '')
}

// Checks the spec tables sent by the form. Returns { error } or { data }.
function parseSpecTables(text) {
  let list
  try {
    list = JSON.parse(text || '[]')
  } catch (err) {
    return { error: 'Spec tables are not valid.' }
  }
  if (!Array.isArray(list) || list.length > 10) return { error: 'Maximum 10 spec tables.' }

  const tables = []
  for (const item of list) {
    const t = item || {}
    const title = clean(t.title)
    const note = clean(t.note)
    const headers = Array.isArray(t.headers) ? t.headers.map(clean) : []

    if (title === '' || title.length > 200) return { error: 'Every table needs a title (max 200 characters).' }
    if (note.length > 500) return { error: 'Table notes can be up to 500 characters.' }
    if (headers.length === 0 || headers.length > 12 || headers.some((h) => h.length > 100)) {
      return { error: 'Each table needs 1 to 12 columns, and column names up to 100 characters.' }
    }

    // every row gets one cell per column; completely empty rows are dropped
    const rows = (Array.isArray(t.rows) ? t.rows : [])
      .map((row) => headers.map((_, i) => clean(Array.isArray(row) ? row[i] : '')))
      .filter((row) => row.some((cell) => cell !== ''))
    if (rows.length > 200 || rows.some((row) => row.some((cell) => cell.length > 300))) {
      return { error: 'Tables can have up to 200 rows, and each cell up to 300 characters.' }
    }

    tables.push({ title, note, headers, rows })
  }
  return { data: tables }
}

// Checks every field of the product form. Returns { error } or { data }.
function readProductForm(body, file) {
  const title = clean(body.title)
  const short = clean(body.short)
  if (title === '' || title.length > 200) return { error: 'Title is required (max 200 characters).' }
  if (short === '' || short.length > 300) return { error: 'Short text is required (max 300 characters).' }
  if (file && !looksLikeImage(file.buffer)) return { error: 'That file is not a valid JPG, PNG or WEBP image.' }

  const points = parseTextList(body.description)
  if (points === null) return { error: 'Description points are not valid.' }
  if (points.length > 30 || points.some((p) => p.length > 500)) {
    return { error: 'Maximum 30 points, each up to 500 characters.' }
  }

  const tables = parseSpecTables(body.tables)
  if (tables.error) return { error: tables.error }

  return {
    data: { title, short, points, tables: tables.data, isActive: body.is_active === 'true' },
  }
}

// Writes the bullets and spec tables of one product (runs inside a transaction)
async function saveProductDetails(conn, id, form) {
  for (const point of form.points) {
    await conn.query('INSERT INTO product_points (product_id, point_text) VALUES (?, ?)', [id, point])
  }
  for (const t of form.tables) {
    await conn.query(
      'INSERT INTO product_tables (product_id, title, headers, table_rows, note) VALUES (?, ?, ?, ?, ?)',
      [id, t.title, JSON.stringify(t.headers), JSON.stringify(t.rows), t.note]
    )
  }
}

// GET /api/admin/products/:id  -> one product with its bullets and tables (hidden ones too)
router.get('/products/:id', async (req, res, next) => {
  try {
    const [products] = await pool.query(
      `SELECT id, title, short_text AS short, image_url AS image, sort_order, is_active
       FROM products WHERE id = ?`,
      [req.params.id]
    )
    if (products.length === 0) return res.status(404).json({ message: 'Product not found' })

    const [points] = await pool.query(
      'SELECT point_text FROM product_points WHERE product_id = ? ORDER BY id',
      [req.params.id]
    )
    const [tables] = await pool.query(
      'SELECT title, headers, table_rows, note FROM product_tables WHERE product_id = ? ORDER BY id',
      [req.params.id]
    )
    res.json({
      ...products[0],
      image: publicImageUrl(products[0].image),
      is_active: Boolean(products[0].is_active),
      description: points.map((p) => p.point_text),
      tables: tables.map((t) => ({ title: t.title, note: t.note || '', headers: t.headers, rows: t.table_rows })),
    })
  } catch (err) {
    next(err)
  }
})

// POST /api/admin/products  -> add a product
// The browser sends a form (multipart): title, short, description (list as JSON),
// tables (list as JSON), is_active, image (file, optional)
router.post('/products', uploadImage, async (req, res, next) => {
  const uploaded = req.file

  const check = readProductForm(req.body, uploaded)
  if (check.error) return res.status(400).json({ message: check.error })
  const form = check.data

  const conn = await pool.getConnection()
  let cloudImage = null
  try {
    // the image goes to Cloudinary first; it is removed again if saving the product fails
    if (uploaded) cloudImage = await uploadProductImage(uploaded.buffer)
    await conn.beginTransaction()

    // next free id: product-5, product-6 ...
    const [idRows] = await conn.query("SELECT id FROM products WHERE id REGEXP '^product-[0-9]+$'")
    let biggest = 0
    for (const row of idRows) {
      const number = parseInt(row.id.replace('product-', ''), 10)
      if (number > biggest) biggest = number
    }
    const id = 'product-' + (biggest + 1)

    // new product goes to the end of the list
    const [orderRows] = await conn.query('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM products')
    const sortOrder = orderRows[0].next

    const imageUrl = cloudImage ? cloudImage.url : null
    const imagePublicId = cloudImage ? cloudImage.publicId : null

    await conn.query(
      'INSERT INTO products (id, title, short_text, image_url, image_public_id, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, form.title, form.short, imageUrl, imagePublicId, sortOrder, form.isActive ? 1 : 0]
    )
    await saveProductDetails(conn, id, form)

    await conn.commit()
    res.status(201).json({ id, image: imageUrl })
  } catch (err) {
    await conn.rollback()
    await deleteProductImage(cloudImage && cloudImage.publicId)
    next(err)
  } finally {
    conn.release()
  }
})

// PUT /api/admin/products/:id  -> save changes to a product (same form as add).
// The id and the position in the list stay the same. A new image replaces the old one.
router.put('/products/:id', uploadImage, async (req, res, next) => {
  const uploaded = req.file

  const check = readProductForm(req.body, uploaded)
  if (check.error) return res.status(400).json({ message: check.error })
  const form = check.data

  const conn = await pool.getConnection()
  let cloudImage = null
  try {
    const [rows] = await conn.query('SELECT image_url, image_public_id FROM products WHERE id = ?', [req.params.id])
    if (rows.length === 0) return res.status(404).json({ message: 'Product not found' })
    const oldImage = rows[0].image_url
    const oldPublicId = rows[0].image_public_id

    // a new image replaces the old one (the old one is removed once the save works)
    if (uploaded) cloudImage = await uploadProductImage(uploaded.buffer)
    const imageUrl = cloudImage ? cloudImage.url : oldImage
    const imagePublicId = cloudImage ? cloudImage.publicId : oldPublicId

    await conn.beginTransaction()
    await conn.query(
      'UPDATE products SET title = ?, short_text = ?, image_url = ?, image_public_id = ?, is_active = ? WHERE id = ?',
      [form.title, form.short, imageUrl, imagePublicId, form.isActive ? 1 : 0, req.params.id]
    )
    // the bullets and tables are replaced with the ones from the form
    await conn.query('DELETE FROM product_points WHERE product_id = ?', [req.params.id])
    await conn.query('DELETE FROM product_tables WHERE product_id = ?', [req.params.id])
    await saveProductDetails(conn, req.params.id, form)

    await conn.commit()

    // the old image is no longer used
    if (cloudImage) {
      if (oldPublicId) await deleteProductImage(oldPublicId)
      else deleteImageFile(oldImage)
    }
    res.json({ id: req.params.id, image: imageUrl })
  } catch (err) {
    await conn.rollback()
    await deleteProductImage(cloudImage && cloudImage.publicId)
    next(err)
  } finally {
    conn.release()
  }
})

// DELETE /api/admin/products/:id  -> remove a product (its points, tables and image file go with it).
// Old enquiries keep the product name they were saved with.
router.delete('/products/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT image_url, image_public_id FROM products WHERE id = ?', [req.params.id])
    if (rows.length === 0) return res.status(404).json({ message: 'Product not found' })

    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id])
    await deleteProductImage(rows[0].image_public_id)
    deleteImageFile(rows[0].image_url)

    res.json({ message: 'Deleted' })
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/enquiries  -> newest first
router.get('/enquiries', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.id, e.name, e.phone, e.email, e.company, e.product_title, e.status, e.created_at,
              (SELECT COUNT(*) FROM enquiry_replies r WHERE r.enquiry_id = e.id) AS reply_count
       FROM enquiries e
       ORDER BY e.created_at DESC, e.id DESC
       LIMIT 200`
    )
    res.json(rows)
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/enquiries/:id  -> one enquiry with the replies already sent
router.get('/enquiries/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, phone, email, company, product_title, message, status, created_at
       FROM enquiries WHERE id = ?`,
      [req.params.id]
    )
    if (rows.length === 0) return res.status(404).json({ message: 'Enquiry not found' })

    const [replies] = await pool.query(
      'SELECT id, message, created_at FROM enquiry_replies WHERE enquiry_id = ? ORDER BY id',
      [req.params.id]
    )
    res.json({ ...rows[0], replies })
  } catch (err) {
    next(err)
  }
})

// POST /api/admin/enquiries/:id/reply  -> email a reply to the visitor and save it
router.post('/enquiries/:id/reply', async (req, res, next) => {
  try {
    const reply = clean(req.body.message)
    if (reply === '' || reply.length > 5000) {
      return res.status(400).json({ message: 'Reply must be 1 to 5000 characters.' })
    }

    const [rows] = await pool.query('SELECT * FROM enquiries WHERE id = ?', [req.params.id])
    if (rows.length === 0) return res.status(404).json({ message: 'Enquiry not found' })
    const enquiry = rows[0]

    // Send first. If the email fails we do NOT save the reply, so the admin can simply try again.
    try {
      await sendReplyMail({
        name: enquiry.name,
        email: enquiry.email,
        product_title: enquiry.product_title,
        original: enquiry.message,
        reply,
      })
    } catch (mailErr) {
      console.error(`Reply to enquiry #${enquiry.id} failed:`, mailErr.message)
      return res.status(502).json({ message: 'The email could not be sent. Please try again.' })
    }

    await pool.query('INSERT INTO enquiry_replies (enquiry_id, message) VALUES (?, ?)', [enquiry.id, reply])
    await pool.query("UPDATE enquiries SET status = 'contacted' WHERE id = ? AND status = 'new'", [enquiry.id])

    res.status(201).json({ message: 'Reply sent' })
  } catch (err) {
    next(err)
  }
})

export default router
