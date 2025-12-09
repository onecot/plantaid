import { supabase, supabaseAdmin } from '../config/supabase.js'

/**
 * User Model - handles all authentication-related database operations
 */
const User = {
    /**
     * Sign in with email and password
     */
    async signIn(email, password) {
        return await supabase.auth.signInWithPassword({ email, password })
    },

    /**
     * Create a new user account
     */
    async signUp(email, password, name) {
        return await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name,
                    display_name: name,
                },
            },
        })
    },

    /**
     * Sign out the current user
     */
    async signOut() {
        return await supabase.auth.signOut()
    },

    /**
     * Send password reset email
     */
    async resetPasswordForEmail(email, redirectUrl) {
        return await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl,
        })
    },

    /**
     * Set session using access token
     */
    async setSession(accessToken) {
        return await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: accessToken,
        })
    },

    /**
     * Update user password
     */
    async updatePassword(password) {
        return await supabase.auth.updateUser({ password })
    },

    /**
     * Find user by email (admin operation)
     */
    async findByEmail(email) {
        const { data: users, error } = await supabaseAdmin.auth.admin.listUsers()

        if (error) {
            return { exists: false, error }
        }

        const userExists = users.users.some(user => user.email?.toLowerCase() === email)
        return { exists: userExists, error: null }
    },
}

export default User
