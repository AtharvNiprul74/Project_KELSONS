import { Router } from 'express'
import pool from '../database/db.js'
import { publicImageUrl } from '../utils/upload.js'

const router = Router()

// GET /api/products  -> list for slider, header menu, footer, enquiry dropdown
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, short_text AS short, image_url AS image
       FROM products
       WHERE is_active = 1
       ORDER BY sort_order, id`
    )
    res.json(rows.map((r) => ({ ...r, image: publicImageUrl(r.image) })))
  } catch (err) {
    next(err)
  }
})

// GET /api/products/:id  -> full detail (bullets + spec tables)
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params

    const [products] = await pool.query(
      `SELECT id, title, short_text AS short, image_url AS image
       FROM products
       WHERE id = ? AND is_active = 1`,
      [id]
    )
    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' })
    }

    const [points] = await pool.query(
      'SELECT point_text FROM product_points WHERE product_id = ? ORDER BY id',
      [id]
    )
    const [tables] = await pool.query(
      `SELECT title, headers, table_rows, note
       FROM product_tables
       WHERE product_id = ? ORDER BY id`,
      [id]
    )

    // Same shape your frontend already uses in products.js
    res.json({
      ...products[0],
      image: publicImageUrl(products[0].image),
      description: points.map((p) => p.point_text),
      tables: tables.map((t) => ({
        title: t.title,
        headers: t.headers,   // mysql2 already parses JSON columns
        rows: t.table_rows,
        ...(t.note ? { note: t.note } : {}),
      })),
    })
  } catch (err) {
    next(err)
  }
})

export default router
