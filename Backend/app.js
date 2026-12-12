import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import routes from './routes/index.js'
import notFound from './middlewares/notFound.js'
import errorHandler from './middlewares/errorHandler.js'

const app = express()

app.use(cors({
    origin: process.env.CORS_ORIGIN
}))
app.use(express.json())

app.use('/api', routes)

// These two must stay last
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
