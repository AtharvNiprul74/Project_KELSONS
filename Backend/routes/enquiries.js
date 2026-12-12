import { Router } from 'express'
import pool from '../database/db.js'
import { enquiryLimiter } from '../middlewares/rateLimiter.js'
import validateEnquiry from '../middlewares/validateEnquiry.js'
import { sendEnquiryMail } from '../utils/mailer.js'

const router = Router()

router.post('/', enquiryLimiter, validateEnquiry, async (req, res, next) => {
  try {
    const { name, phone, email, company, product, message } = req.enquiry
    let productId = null
    let productTitle = 'General Enquiry'
    if (product) {
      const [rows] = await pool.query('SELECT id, title FROM products WHERE id = ?', [product])
      if (rows.length === 0) {
        return res.status(400).json({ message: 'Selected product does not exist.' })
      }
      productId = rows[0].id
      productTitle = rows[0].title
    }

    const [result] = await pool.query(
      `INSERT INTO enquiries (name, phone, email, company, product_id, product_title, message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, phone, email, company || null, productId, productTitle, message]
    )

    try {
      await sendEnquiryMail({ name, phone, email, company, product_title: productTitle, message })
      await pool.query('UPDATE enquiries SET email_sent = 1 WHERE id = ?', [result.insertId])
    } catch (mailErr) {
      console.error(`Enquiry #${result.insertId} saved but email failed:`, mailErr.message)
    }

    res.status(201).json({ message: 'Enquiry sent' })
  } catch (err) {
    next(err)
  }
})

export default router
