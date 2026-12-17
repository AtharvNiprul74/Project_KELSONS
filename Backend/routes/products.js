import { Router } from 'express'
import { productsRef, productSummary, productDetail } from '../database/store.js'
import { readDetails } from '../database/productDetails.js'

const router = Router()

// GET /api/products  -> list for slider, header menu, footer, enquiry dropdown
router.get('/', async (req, res, next) => {
  try {
    const snap = await productsRef().where('isActive', '==', true).get()
    const list = snap.docs
      .map((d) => productSummary(d.id, d.data()))
      .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id))
    res.json(list)
  } catch (err) {
    next(err)
  }
})

// GET /api/products/:id  -> full detail (bullets + spec tables)
router.get('/:id', async (req, res, next) => {
  try {
    const snap = await productsRef().doc(req.params.id).get()
    if (!snap.exists || snap.data().isActive !== true) {
      return res.status(404).json({ message: 'Product not found' })
    }
    const details = await readDetails(snap.ref)
    res.json(productDetail(snap.id, snap.data(), details))
  } catch (err) {
    next(err)
  }
})

export default router
