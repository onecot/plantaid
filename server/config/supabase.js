import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey || !supabaseServiceKey) {
    throw new Error('SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY must be set (see server/.env.example)')
}

// The server handles many users at once, so no client may keep a session.
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }

// A client remembers the last user who signed in. Create one per request so
// that one user's session is never used for another user.
export const createUserClient = () => createClient(supabaseUrl, supabaseKey, options)

// Admin client, bypasses Row Level Security. Never sign in with this client.
// Callers must check that the row belongs to the authenticated user.
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, options)
