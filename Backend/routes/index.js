import { Router } from 'express'
import productsRouter from './products.js'
import enquiriesRouter from './enquiries.js'
import adminRouter from './admin.js'
import siteRouter from './site.js'

const router = Router()

router.get('/health', (req, res) => res.json({ status: 'ok' }))
router.use('/products', productsRouter)
router.use('/enquiries', enquiriesRouter)
router.use('/site', siteRouter)
router.use('/admin', adminRouter)

export default router
