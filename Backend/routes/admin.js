import { Router } from 'express'
import pool from '../database/db.js'
import requireAdmin from '../middlewares/requireAdmin.js'
import validateProduct from '../middlewares/validateProduct.js'

const router = Router()

router.use(requireAdmin)

const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v)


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
    res.json(rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) })))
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
export default router
