const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[0-9+\-()\s]{7,20}$/

const clean = (v) => (typeof v === 'string' ? v.trim() : '')

export default function validateEnquiry(req, res, next) {
  const body = req.body || {}

  // Honeypot: real people never fill this hidden field. Pretend success, save nothing.
  if (clean(body.website)) {
    return res.status(201).json({ message: 'Enquiry sent' })
  }

  const data = {
    name: clean(body.name),
    phone: clean(body.phone),
    email: clean(body.email),
    company: clean(body.company),
    product: clean(body.product),
    message: clean(body.message),
  }

  const errors = {}
  if (data.name.length < 2 || data.name.length > 100) errors.name = 'Name must be 2 to 100 characters'
  if (!PHONE_RE.test(data.phone)) errors.phone = 'Enter a valid phone number'
  if (!EMAIL_RE.test(data.email) || data.email.length > 150) errors.email = 'Enter a valid email'
  if (data.company.length > 150) errors.company = 'Company name is too long'
  if (data.product.length > 50) errors.product = 'Invalid product'
  if (data.message.length < 5 || data.message.length > 2000) errors.message = 'Message must be 5 to 2000 characters'

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Please check the form and try again.', errors })
  }

  req.enquiry = data // cleaned values for the route
  next()
}
