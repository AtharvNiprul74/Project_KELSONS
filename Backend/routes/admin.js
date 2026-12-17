import { Router } from 'express'
import requireAdmin from '../middlewares/requireAdmin.js'
import { sendReplyMail } from '../utils/mailer.js'
import { uploadImage, looksLikeImage, uploadProductImage, deleteProductImage } from '../utils/upload.js'
import { db, FieldValue } from '../database/firestore.js'
import { productsRef, enquiriesRef, productSummary, productDetail, enquirySummary, toIso } from '../database/store.js'
import { CATEGORY_IDS } from '../utils/categories.js'
import { readSiteForm } from '../utils/siteContent.js'
import { replaceDetails, deleteDetails, readDetails } from '../database/productDetails.js'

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
    const snap = await productsRef().orderBy('sortOrder').get()
    const list = snap.docs
      .map((d) => productSummary(d.id, d.data()))
      .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id))
    res.json(list)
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
    const ref = productsRef().doc(req.params.id)
    const snap = await ref.get()
    if (!snap.exists) return res.status(404).json({ message: 'Product not found' })

    await ref.update({ isActive: req.body.is_active, updatedAt: FieldValue.serverTimestamp() })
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
  const category = clean(body.category)
  if (title === '' || title.length > 200) return { error: 'Title is required (max 200 characters).' }
  if (!CATEGORY_IDS.includes(category)) return { error: 'Please choose a category.' }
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
    data: { title, short, category, points, tables: tables.data, isActive: body.is_active === 'true' },
  }
}

// The product document holds only the summary the public list may read.
// Bullets and tables are saved separately (see database/productDetails.js).
function summaryDocument(form, imageUrl, imagePublicId, sortOrder) {
  return {
    title: form.title,
    short: form.short,
    category: form.category,
    image: imageUrl,
    imagePublicId,
    sortOrder,
    isActive: form.isActive,
    updatedAt: FieldValue.serverTimestamp(),
  }
}

// Next position in the list, changed in a transaction so two saves never get the same number
async function nextSortOrder() {
  const counterRef = db.collection('meta').doc('counters')
  return db.runTransaction(async (t) => {
    const snap = await t.get(counterRef)
    const next = ((snap.exists && snap.data().lastSortOrder) || 0) + 1
    t.set(counterRef, { lastSortOrder: next }, { merge: true })
    return next
  })
}

// PUT /api/admin/site  -> saves the home page content (About, clients, contact, regions)
router.put('/site', async (req, res, next) => {
  try {
    const form = readSiteForm(req.body)
    if (form.error) return res.status(400).json({ message: form.error })
    await db.collection('site').doc('content').set({ ...form.data, updatedAt: FieldValue.serverTimestamp() })
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/products/:id  -> one product with its bullets and tables (hidden ones too)
router.get('/products/:id', async (req, res, next) => {
  try {
    const snap = await productsRef().doc(req.params.id).get()
    if (!snap.exists) return res.status(404).json({ message: 'Product not found' })
    const details = await readDetails(snap.ref)
    res.json(productDetail(snap.id, snap.data(), details))
  } catch (err) {
    next(err)
  }
})

// POST /api/admin/products  -> add a product. Firestore gives it a random id.
// The browser sends a form (multipart): title, short, category, description (list as JSON),
// tables (list as JSON), is_active, image (file, optional)
router.post('/products', uploadImage, async (req, res, next) => {
  const check = readProductForm(req.body, req.file)
  if (check.error) return res.status(400).json({ message: check.error })
  const form = check.data

  let cloudImage = null
  let ref = null
  try {
    if (req.file) cloudImage = await uploadProductImage(req.file.buffer)
    const sortOrder = await nextSortOrder()

    ref = productsRef().doc() // random id, e.g. 9fK2xQ7mZp1RtA0bLw3c
    await ref.create({
      ...summaryDocument(form, cloudImage ? cloudImage.url : null, cloudImage ? cloudImage.publicId : null, sortOrder),
      createdAt: FieldValue.serverTimestamp(),
    })
    await replaceDetails(ref, form)

    res.status(201).json({ id: ref.id, image: cloudImage ? cloudImage.url : null })
  } catch (err) {
    // saving failed: remove what was just written
    if (ref) await ref.delete().catch(() => {})
    await deleteProductImage(cloudImage && cloudImage.publicId)
    next(err)
  }
})

// PUT /api/admin/products/:id  -> save changes to a product (same form as add).
// The id and the position in the list stay the same. A new image replaces the old one.
router.put('/products/:id', uploadImage, async (req, res, next) => {
  const check = readProductForm(req.body, req.file)
  if (check.error) return res.status(400).json({ message: check.error })
  const form = check.data

  const ref = productsRef().doc(req.params.id)
  let cloudImage = null
  try {
    const snap = await ref.get()
    if (!snap.exists) return res.status(404).json({ message: 'Product not found' })
    const old = snap.data()

    if (req.file) cloudImage = await uploadProductImage(req.file.buffer)
    const imageUrl = cloudImage ? cloudImage.url : old.image || null
    const imagePublicId = cloudImage ? cloudImage.publicId : old.imagePublicId || null

    await ref.update(summaryDocument(form, imageUrl, imagePublicId, old.sortOrder))
    await replaceDetails(ref, form)

    // the old image is no longer used
    if (cloudImage && old.imagePublicId) await deleteProductImage(old.imagePublicId)
    res.json({ id: req.params.id, image: imageUrl })
  } catch (err) {
    await deleteProductImage(cloudImage && cloudImage.publicId)
    next(err)
  }
})

// DELETE /api/admin/products/:id  -> remove a product, its bullets, tables and image.
// Old enquiries keep the product name they were saved with.
router.delete('/products/:id', async (req, res, next) => {
  try {
    const ref = productsRef().doc(req.params.id)
    const snap = await ref.get()
    if (!snap.exists) return res.status(404).json({ message: 'Product not found' })

    await deleteDetails(ref)
    await ref.delete()
    await deleteProductImage(snap.data().imagePublicId)

    res.json({ message: 'Deleted' })
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/enquiries  -> newest first
router.get('/enquiries', async (req, res, next) => {
  try {
    const snap = await enquiriesRef().orderBy('createdAt', 'desc').limit(200).get()
    res.json(snap.docs.map((d) => enquirySummary(d.id, d.data())))
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/enquiries/:id  -> one enquiry with the replies already sent
router.get('/enquiries/:id', async (req, res, next) => {
  try {
    const ref = enquiriesRef().doc(req.params.id)
    const snap = await ref.get()
    if (!snap.exists) return res.status(404).json({ message: 'Enquiry not found' })

    const replySnap = await ref.collection('replies').orderBy('createdAt').get()
    const replies = replySnap.docs.map((r) => ({
      id: r.id,
      message: r.data().message,
      created_at: toIso(r.data().createdAt),
    }))

    res.json({ ...enquirySummary(snap.id, snap.data()), message: snap.data().message, replies })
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

    const ref = enquiriesRef().doc(req.params.id)
    const snap = await ref.get()
    if (!snap.exists) return res.status(404).json({ message: 'Enquiry not found' })
    const enquiry = snap.data()

    // Send first. If the email fails we do NOT save the reply, so the admin can simply try again.
    try {
      await sendReplyMail({
        name: enquiry.name,
        email: enquiry.email,
        product_title: enquiry.productTitle,
        original: enquiry.message,
        reply,
      })
    } catch (mailErr) {
      console.error(`Reply to enquiry ${req.params.id} failed:`, mailErr.message)
      return res.status(502).json({ message: 'The email could not be sent. Please try again.' })
    }

    // The reply, the reply count and the status change are saved together
    const batch = db.batch()
    batch.set(ref.collection('replies').doc(), { message: reply, createdAt: FieldValue.serverTimestamp() })
    const changes = { replyCount: FieldValue.increment(1) }
    if (enquiry.status === 'new') changes.status = 'contacted'
    batch.update(ref, changes)
    await batch.commit()

    res.status(201).json({ message: 'Reply sent' })
  } catch (err) {
    next(err)
  }
})

export default router
