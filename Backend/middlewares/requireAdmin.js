import 'dotenv/config'
import { getAuth } from 'firebase-admin/auth'
import '../database/firestore.js' // starts Firebase Admin

if (!process.env.ADMIN_EMAIL) {
  console.warn('ADMIN_EMAIL is not set: every admin request will be refused')
}

// Checks the login token with Firebase Admin. Firebase signs the token,
// so this check works offline and needs no API key.
export default async function requireAdmin(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ')
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Login required' })
  }

  let email = ''
  try {
    const decoded = await getAuth().verifyIdToken(token)
    email = (decoded.email || '').toLowerCase()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired login' })
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  if (!adminEmail || email !== adminEmail) {
    return res.status(403).json({ message: 'This account is not allowed' })
  }

  req.admin = { email }
  next()
}
