import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import routes from './routes/index.js'
import notFound from './middlewares/notFound.js'
import errorHandler from './middlewares/errorHandler.js'
import { uploadDir } from './utils/upload.js'

const app = express()

// Set TRUST_PROXY=1 in .env when deployed behind nginx/a host proxy,
// so the rate limiter sees the visitor's real IP
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY))

// CORS_ORIGIN can hold several addresses, comma separated:
// http://localhost:5173,https://www.kelsonsgroup.com
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, '')) // ignore a trailing slash
  .filter(Boolean)

app.use(cors({ origin: allowedOrigins }))
app.use(express.json())

// Uploaded product images (the file names are random, so they can be cached for a long time)
app.use(
  '/uploads',
  express.static(uploadDir, {
    maxAge: '30d',
    immutable: true,
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  })
)

app.use('/api', routes)

// These two must stay last
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
