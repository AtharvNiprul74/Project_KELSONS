import 'dotenv/config'

if (!process.env.FIREBASE_API_KEY) {
  console.warn('FIREBASE_API_KEY is not set: admin login will not work')
}
if (!process.env.ADMIN_EMAIL) {
  console.warn('ADMIN_EMAIL is not set: every admin request will be refused')
}

// Firebase's public "who owns this login token?" address (no SDK needed)
const LOOKUP_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup'

// Protects every /api/admin route.
// 1. The browser sends the Firebase login token: Authorization: Bearer <token>
// 2. We ask Firebase who the token belongs to
// 3. Only the one email in ADMIN_EMAIL is allowed
export default async function requireAdmin(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ')
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Login required' })
  }

  let email = ''
  try {
    const response = await fetch(`${LOOKUP_URL}?key=${process.env.FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
    })
    const data = await response.json()

    if (!response.ok) {
      const reason = (data.error && data.error.message) || 'unknown'
      // INVALID_ID_TOKEN / TOKEN_EXPIRED are normal. Anything else is usually a wrong FIREBASE_API_KEY.
      if (!/INVALID_ID_TOKEN|TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|CREDENTIAL_TOO_OLD/.test(reason)) {
        console.error('Firebase refused the check:', reason)
      }
      return res.status(401).json({ message: 'Invalid or expired login' })
    }
    email = ((data.users && data.users[0] && data.users[0].email) || '').toLowerCase()
  } catch (err) {
    console.error('Could not reach Firebase:', err.message)
    return res.status(503).json({ message: 'Could not verify login right now. Please try again.' })
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  if (!adminEmail || email !== adminEmail) {
    return res.status(403).json({ message: 'This account is not allowed' })
  }

  req.admin = { email }
  next()
}