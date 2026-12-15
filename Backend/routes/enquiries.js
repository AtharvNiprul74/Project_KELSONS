import { Router } from 'express'
import { db, FieldValue } from '../database/firestore.js'
import { productsRef, enquiriesRef } from '../database/store.js'
import { enquiryLimiter } from '../middlewares/rateLimiter.js'
import validateEnquiry from '../middlewares/validateEnquiry.js'
import { sendEnquiryMail, sendAcknowledgementMail } from '../utils/mailer.js'
import { referenceCode } from '../utils/emailTemplates.js'

const router = Router()

// POST /api/enquiries
router.post('/', enquiryLimiter, validateEnquiry, async (req, res, next) => {
  try {
    const { name, phone, email, company, product, message } = req.enquiry

    // Product title comes from OUR database, never from the browser
    let productId = null
    let productTitle = 'General Enquiry'
    if (product) {
      const snap = await productsRef().doc(product).get()
      if (!snap.exists) {
        return res.status(400).json({ message: 'Selected product does not exist.' })
      }
      productId = snap.id
      productTitle = snap.data().title
    }

    // 1. Save first, so the enquiry is never lost even if email fails
    const ref = enquiriesRef().doc()
    await ref.set({
      name,
      phone,
      email,
      company: company || null,
      productId,
      productTitle,
      message,
      status: 'new',
      emailSent: false,
      replyCount: 0,
      createdAt: FieldValue.serverTimestamp(),
    })

    // 2. Then email. A mail failure must not make the visitor think the enquiry failed.
    try {
      await sendEnquiryMail({ name, phone, email, company, product_title: productTitle, message })
      await ref.update({ emailSent: true })
    } catch (mailErr) {
      console.error(`Enquiry ${ref.id} saved but email failed:`, mailErr.message)
    }

    // 3. Thank-you mail to the visitor (if this fails, nothing else is affected)
    try {
      await sendAcknowledgementMail({ name, email, product_title: productTitle, message, reference: referenceCode(ref.id) })
    } catch (ackErr) {
      console.error(`Enquiry ${ref.id}: acknowledgement mail failed:`, ackErr.message)
    }

    res.status(201).json({ message: 'Enquiry sent' })
  } catch (err) {
    next(err)
  }
})

export default router
