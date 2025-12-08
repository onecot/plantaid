import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'
import { InferenceClient } from '@huggingface/inference'

const app = express()

// Add root GET / handler for Vercel health check and browser visits
app.get('/', (req, res) => {
    res.status(200).json({ message: 'PlantAid API server is running.' })
})

// Parse JSON and form bodies
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Enable CORS for frontend
// Allow multiple origins via comma-separated ALLOWED_ORIGIN; fallback to localhost for dev
const allowedOrigins = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(o => o.trim())
app.use(cors({ origin: allowedOrigins }))

// Use environment-specified Supabase URL (fallback to original project URL)
const supabaseUrl = process.env.SUPABASE_URL || 'https://zoutdkuoqlmlwoyutdhy.supabase.co'
const supabaseKey = process.env.SUPABASE_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY
const supabase = createClient(supabaseUrl, supabaseKey)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

app.get('/api', (req, res) => {
    res.send('Hello World')
})

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase()
    const password = (req.body.password || '').trim()
    if (!email || !password) return res.status(400).json({ error: 'Please enter both email and password' })

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    // Check for error OR missing user/session
    if (error || !data.user || !data.session) {
        // Customize error messages based on Supabase error
        let friendlyError = 'Invalid email or password'
        if (error?.message?.includes('Email not confirmed')) {
            friendlyError = 'Please verify your email before logging in'
        } else if (error?.message?.includes('Invalid login credentials')) {
            friendlyError = 'Incorrect email or password. Please try again'
        } else if (error?.message?.includes('Too many requests')) {
            friendlyError = 'Too many login attempts. Please try again later'
        }
        return res.status(401).json({ error: friendlyError })
    }

    res.json({ user: data.user, session: data.session })
})

// Signup endpoint
app.post('/api/auth/signup', async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase()
    const password = (req.body.password || '').trim()
    const name = (req.body.name || '').trim()
    if (!email || !password) return res.status(400).json({ error: 'Please enter both email and password' })

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name,
                display_name: name,
            },
        },
    })

    if (error) {
        // Customize error messages
        let friendlyError = 'Unable to create account. Please try again'
        if (error.message?.includes('already registered')) {
            friendlyError = 'This email is already registered. Please log in instead'
        } else if (error.message?.includes('Password should be at least')) {
            friendlyError = 'Password must be at least 6 characters long'
        } else if (error.message?.includes('valid email')) {
            friendlyError = 'Please enter a valid email address'
        }
        return res.status(400).json({ error: friendlyError })
    }

    res.json({ user: data.user, session: data.session })
})

// Logout endpoint
app.post('/api/auth/logout', async (req, res) => {
    const { error } = await supabase.auth.signOut()

    if (error) return res.status(400).json({ error: error.message })

    res.json({ message: 'Logged out successfully!' })
})

// Forgot password endpoint - sends reset email
app.post('/api/auth/forgot-password', async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase()
    if (!email) return res.status(400).json({ error: 'Please enter your email address' })

    try {
        // Check if user exists using admin API
        const { data: users, error: lookupError } = await supabaseAdmin.auth.admin.listUsers()

        if (lookupError) {
            console.error('User lookup error:', lookupError)
            return res.status(500).json({ error: 'Failed to verify email. Please try again.' })
        }

        const userExists = users.users.some(user => user.email?.toLowerCase() === email)

        if (!userExists) {
            return res.status(404).json({ error: 'No account found with this email address.' })
        }

        // Determine redirect URL based on environment
        const redirectUrl = process.env.NODE_ENV === 'production'
            ? 'https://plant-aid.vercel.app/reset-password'
            : 'http://localhost:5173/reset-password'

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl,
        })

        if (error) {
            console.error('Reset password error:', error)
            return res.status(500).json({ error: 'Failed to send reset email. Please try again.' })
        }

        res.json({ message: 'Password reset email sent successfully' })
    } catch (err) {
        console.error('Forgot password error:', err)
        res.status(500).json({ error: 'Failed to send reset email. Please try again.' })
    }
})

// Reset password endpoint - updates password with token
app.post('/api/auth/reset-password', async (req, res) => {
    const { accessToken, password } = req.body

    if (!accessToken) {
        return res.status(400).json({ error: 'Invalid or expired reset link. Please request a new one.' })
    }

    if (!password || password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' })
    }

    try {
        // Set the session using the access token from the email link
        const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: accessToken, // Supabase may send both as same in some flows
        })

        if (sessionError) {
            console.error('Session error:', sessionError)
            return res.status(400).json({ error: 'Invalid or expired reset link. Please request a new one.' })
        }

        // Update the password
        const { error: updateError } = await supabase.auth.updateUser({
            password: password
        })

        if (updateError) {
            console.error('Password update error:', updateError)
            return res.status(400).json({ error: updateError.message || 'Failed to reset password' })
        }

        // Sign out after password reset
        await supabase.auth.signOut()

        res.json({ message: 'Password reset successfully' })
    } catch (err) {
        console.error('Reset password error:', err)
        res.status(500).json({ error: 'Failed to reset password. Please try again.' })
    }
})

// Plant disease diagnosis endpoint
app.post('/api/diagnose', async (req, res) => {
    try {
        const { imageUrl } = req.body

        if (!imageUrl) {
            return res.status(400).json({
                success: false,
                error: {
                    message: 'Image URL is required',
                    code: 'MISSING_IMAGE',
                },
            })
        }

        if (!process.env.HF_TOKEN) {
            return res.status(500).json({
                success: false,
                error: {
                    message: 'AI service not configured',
                    code: 'SERVICE_ERROR',
                },
            })
        }

        const client = new InferenceClient(process.env.HF_TOKEN)

        const response = await client.chatCompletion({
            model: "google/gemma-3-27b-it:nebius",
            // model: 'Qwen/Qwen2.5-VL-72B-Instruct',
            messages: [
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            // text: 'Analyze this image carefully. First, determine if it contains a plant leaf or leaves. If yes, identify any diseases or issues and recommend 3-4 concise treatment solutions in bullet points. If no leaf is detected, respond with "No plant leaf detected in image."',
                            text: `
                                Analyze the image carefully.

                                1) Determine if it contains a plant leaf or leaves.
                                2) If yes, diagnose the most likely disease and provide severity and confidence.
                                3) Provide 3–4 concise, actionable treatment recommendations as short bullet phrases.
                                4) If no leaf is detected, report that explicitly.

                                Output ONLY the following JSON in UTF-8, with no extra text:

                                {
                                    "hasLeaf": true|false,
                                    "message": "No plant leaf detected in image." | null,
                                    "diagnosis": {
                                        "disease": "Late Blight" | "Powdery Mildew" | "Bacterial Spot" | "Leaf Curl" | "Early Blight" | "Mosaic Virus" | "Healthy" | "Undefined",
                                        "confidence": <number between 0% and 100% with percent symbol>,
                                        "severity": "Low" | "Medium" | "High" | "No severity"
                                    },
                                    "recommendations": [
                                        "<bullet point 1>",
                                        "<bullet point 2>",
                                        "<bullet point 3>",
                                        "<bullet point 4>"
                                    ]
                                }

                                Rules:
                                - If hasLeaf is false, diagnosis.disease must be "Undefined"
                                - If hasLeaf is true but possibly does have disease, diagnosis.disease must be "Healthy"
                                - If diagnosis.disease is "Healthy", severity must be "No severity"
                                - "contains_leaf" must be a boolean.
                                - If "contains_leaf" is false: set "message" to "No plant leaf detected in image.", "diagnosis" to null, and "recommendations" to an empty array [].
                                - If "contains_leaf" is true: set "message" to null; "disease" must be exactly one of the allowed labels or "None" if healthy/uncertain; "confidence" must be a decimal in [0,1] with two digits (e.g., 0.87); "severity" must be one of "Low", "Medium", "High".
                                - "recommendations" must contain 3 to 4 short, imperative bullet phrases (no numbering, no long sentences).
                                - Do not include any text outside the JSON. Do not add fields or change key names.
                            `
                        },
                        {
                            type: 'image_url',
                            image_url: {
                                url: imageUrl,
                            },
                        },
                    ],
                },
            ],
            max_tokens: 500,
        })

        const aiMessage = response.choices[0].message
        const cleanContent = aiMessage.content.trim()

        // Parse JSON response from AI
        let parsedResponse
        try {
            // Remove markdown code blocks if present
            let jsonString = cleanContent
            if (jsonString.includes('```json')) {
                jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '')
            } else if (jsonString.includes('```')) {
                jsonString = jsonString.replace(/```\n?/g, '')
            }

            parsedResponse = JSON.parse(jsonString.trim())
        } catch (parseError) {
            console.error('Failed to parse AI response:', cleanContent)
            return res.status(500).json({
                success: false,
                error: {
                    message: 'AI returned invalid format',
                    code: 'PARSE_ERROR',
                    timestamp: new Date().toISOString(),
                },
            })
        }

        // Structure response based on parsed JSON
        const hasLeaf = parsedResponse.hasLeaf === true
        const disease = parsedResponse.diagnosis?.disease || 'Unknown'
        const severity = disease === 'Healthy' ? 'No severity' : (parsedResponse.diagnosis?.severity || 'Unknown')

        const responseData = {
            success: true,
            data: {
                hasLeaf: hasLeaf,
                message: parsedResponse.message || null,
                diagnosis: hasLeaf ? {
                    disease: disease,
                    confidence: parsedResponse.diagnosis?.confidence || '0%',
                    severity: severity,
                } : null,
                recommendations: parsedResponse.recommendations || [],
                imageAnalyzed: true,
                metadata: {
                    model: response.model,
                    tokensUsed: response.usage?.total_tokens || 0,
                    timestamp: new Date(response.created * 1000).toISOString(),
                },
            },
        }

        res.json(responseData)
    } catch (err) {
        console.error('Diagnosis error:', err)
        res.status(500).json({
            success: false,
            error: {
                message: err.message || 'Failed to analyze image',
                code: 'AI_ERROR',
                timestamp: new Date().toISOString(),
            },
        })
    }
})

// Save diagnosis to history
app.post('/api/diagnose/save', async (req, res) => {
    try {
        const { userId, imageUrl, diagnosis, recommendations, hasLeaf, message, metadata } = req.body

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: { message: 'User ID is required', code: 'MISSING_USER_ID' },
            })
        }

        // Compute type based on hasLeaf and disease
        let type = 'no_leaf'
        if (hasLeaf) {
            const disease = diagnosis?.disease
            if (!disease || disease === 'None' || disease === 'Healthy') {
                type = 'healthy'
            } else {
                type = 'diseased'
            }
        }

        // Insert diagnosis record into Supabase (using admin client to bypass RLS)
        const { data, error } = await supabaseAdmin.from('diagnoses').insert({
            user_id: userId,
            image_url: imageUrl,
            has_leaf: hasLeaf,
            message: message,
            disease: diagnosis?.disease || null,
            confidence: diagnosis?.confidence || null,
            severity: diagnosis?.severity || null,
            recommendations: recommendations,
            model: metadata?.model || null,
            tokens_used: metadata?.tokensUsed || 0,
            type: type,
            created_at: new Date().toISOString(),
        }).select()

        if (error) {
            console.error('Supabase error:', error)
            return res.status(500).json({
                success: false,
                error: { message: error.message, code: 'DATABASE_ERROR' },
            })
        }

        res.json({
            success: true,
            data: data[0],
        })
    } catch (err) {
        console.error('Save diagnosis error:', err)
        res.status(500).json({
            success: false,
            error: {
                message: err.message || 'Failed to save diagnosis',
                code: 'SAVE_ERROR',
                timestamp: new Date().toISOString(),
            },
        })
    }
})

// Get user's diagnosis history
app.get('/api/diagnoses/:userId', async (req, res) => {
    try {
        const { userId } = req.params
        const { filter } = req.query

        let query = supabaseAdmin
            .from('diagnoses')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

        // Apply filters
        if (filter === 'diseased') {
            query = query.eq('has_leaf', true).neq('disease', 'None')
        } else if (filter === 'healthy') {
            query = query.or('has_leaf.eq.false,disease.eq.None')
        }

        const { data, error } = await query

        if (error) {
            console.error('Supabase error:', error)
            return res.status(500).json({
                success: false,
                error: { message: error.message, code: 'DATABASE_ERROR' },
            })
        }

        res.json({
            success: true,
            data: data,
        })
    } catch (err) {
        console.error('Fetch diagnoses error:', err)
        res.status(500).json({
            success: false,
            error: {
                message: err.message || 'Failed to fetch diagnoses',
                code: 'FETCH_ERROR',
                timestamp: new Date().toISOString(),
            },
        })
    }
})

// Delete a diagnosis
app.delete('/api/diagnoses/:diagnosisId', async (req, res) => {
    try {
        const { diagnosisId } = req.params
        const { userId } = req.body

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: { message: 'User ID is required', code: 'MISSING_USER_ID' },
            })
        }

        // Delete diagnosis (only if it belongs to the user)
        const { data, error } = await supabaseAdmin
            .from('diagnoses')
            .delete()
            .eq('id', diagnosisId)
            .eq('user_id', userId)
            .select()

        if (error) {
            console.error('Supabase error:', error)
            return res.status(500).json({
                success: false,
                error: { message: error.message, code: 'DATABASE_ERROR' },
            })
        }

        if (!data || data.length === 0) {
            return res.status(404).json({
                success: false,
                error: { message: 'Diagnosis not found or unauthorized', code: 'NOT_FOUND' },
            })
        }

        res.json({
            success: true,
            message: 'Diagnosis deleted successfully',
        })
    } catch (err) {
        console.error('Delete diagnosis error:', err)
        res.status(500).json({
            success: false,
            error: {
                message: err.message || 'Failed to delete diagnosis',
                code: 'DELETE_ERROR',
                timestamp: new Date().toISOString(),
            },
        })
    }
})

// Only start listener locally (Vercel provides its own handler)
if (!process.env.VERCEL) {
    const PORT = process.env.PORT || 3000
    app.listen(PORT, () => {
        console.log(`Server running locally on http://localhost:${PORT}`)
    })
}

export default app