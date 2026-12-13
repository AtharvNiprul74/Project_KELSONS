import { Router } from 'express'
import pool from '../database/db.js'
import requireAdmin from '../middlewares/requireAdmin.js'
import { sendReplyMail } from '../utils/mailer.js'
import { uploadImage, looksLikeImage, removeUploadedFile, deleteImageFile, publicImageUrl } from '../utils/upload.js'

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

// POST /api/admin/products  -> add a product
// The browser sends a form (multipart): title, short, description (list as JSON), is_active, image (file)
router.post('/products', uploadImage, async (req, res, next) => {
  const uploaded = req.file // undefined when no image was chosen

  // answer 400 and throw away the uploaded file
  const reject = (message) => {
    removeUploadedFile(uploaded)
    return res.status(400).json({ message })
  }

  const title = clean(req.body.title)
  const short = clean(req.body.short)
  const isActive = req.body.is_active === 'true'

  let points = []
  try {
    const list = JSON.parse(req.body.description || '[]')
    if (Array.isArray(list)) points = list.map(clean).filter((p) => p !== '')
  } catch (err) {
    return reject('Description points are not valid.')
  }

  if (title === '' || title.length > 200) return reject('Title is required (max 200 characters).')
  if (short === '' || short.length > 300) return reject('Short text is required (max 300 characters).')
  if (points.length > 30 || points.some((p) => p.length > 500)) {
    return reject('Maximum 30 points, each up to 500 characters.')
  }
  if (uploaded && !looksLikeImage(uploaded.path)) return reject('That file is not a valid JPG, PNG or WEBP image.')

  const conn = await pool.getConnection()
  try {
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

    // the path is created automatically from the uploaded file
    const imagePath = uploaded ? '/uploads/' + uploaded.filename : null

    await conn.query(
      'INSERT INTO products (id, title, short_text, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [id, title, short, imagePath, sortOrder, isActive ? 1 : 0]
    )
    for (const point of points) {
      await conn.query('INSERT INTO product_points (product_id, point_text) VALUES (?, ?)', [id, point])
    }

    await conn.commit()
    res.status(201).json({ id, image: publicImageUrl(imagePath) })
  } catch (err) {
    await conn.rollback()
    removeUploadedFile(uploaded)
    next(err)
  } finally {
    conn.release()
  }
})

// DELETE /api/admin/products/:id  -> remove a product (its points, tables and image file go with it).
// Old enquiries keep the product name they were saved with.
router.delete('/products/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT image_url FROM products WHERE id = ?', [req.params.id])
    if (rows.length === 0) return res.status(404).json({ message: 'Product not found' })

    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id])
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
