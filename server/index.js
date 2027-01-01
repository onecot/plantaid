import 'dotenv/config'
import app from './app.js'

// Only start listener locally (Vercel provides its own handler)
if (!process.env.VERCEL) {
    const PORT = process.env.PORT || 3000
    app.listen(PORT, () => {
        console.log(`Server running locally on http://localhost:${PORT}`)
    })
}

export default app
