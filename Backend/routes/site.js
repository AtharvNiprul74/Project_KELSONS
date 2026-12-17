import { Router } from 'express'
import { db } from '../database/firestore.js'

const router = Router()

// GET /api/site  -> home page content saved from the admin (null until it has been saved once)
router.get('/', async (req, res, next) => {
  try {
    const snap = await db.collection('site').doc('content').get()
    if (!snap.exists) return res.json(null)
    const d = snap.data()
    res.json({ aboutText: d.aboutText, contact: d.contact, clients: d.clients, regions: d.regions })
  } catch (err) {
    next(err)
  }
})

export default router
