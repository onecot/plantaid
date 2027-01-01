import express from 'express'
import cors from 'cors'

import authRoutes from './routes/authRoutes.js'
import diagnosisRoutes from './routes/diagnosisRoutes.js'

const app = express()

// Enable CORS for frontend
const allowedOrigins = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(o => o.trim())
app.use(cors({ origin: allowedOrigins }))

// Parse JSON bodies. Images are sent as base64, so the limit is high.
app.use(express.json({ limit: '10mb' }))

// Express leaves req.body undefined when a request has no JSON body
app.use((req, res, next) => {
    req.body ??= {}
    next()
})

// Health checks
app.get(['/', '/api'], (req, res) => {
    res.json({ message: 'PlantAid API server is running.' })
})

// Mount routes
app.use('/api/auth', authRoutes)
app.use('/api/diagnose', diagnosisRoutes)
app.use('/api/diagnoses', diagnosisRoutes)

// Errors raised before a controller runs, such as invalid or oversized JSON
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    const status = err.status || 500
    if (status >= 500) console.error('Unhandled error:', err)
    const message = status === 413 ? 'Image is too large'
        : status < 500 ? 'Invalid request'
        : 'Something went wrong. Please try again'
    res.status(status).json({ success: false, error: { message, code: 'REQUEST_ERROR' } })
})

export default app
