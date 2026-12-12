import { Router } from 'express'
import productsRouter from './products.js'
import enquiriesRouter from './enquiries.js'

const router = Router()

router.get('/health', (req, res) => res.json({ status: 'ok' }))
router.use('/products', productsRouter)
router.use('/enquiries', enquiriesRouter)

export default router
