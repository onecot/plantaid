import { createUserClient, supabaseAdmin } from '../config/supabase.js'

/**
 * User Model - handles all authentication-related database operations
 */
const User = {
    /**
     * Sign in with email and password
     */
    async signIn(email, password) {
        return await createUserClient().auth.signInWithPassword({ email, password })
    },

    /**
     * Create a new user account
     */
    async signUp(email, password, name) {
        return await createUserClient().auth.signUp({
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
     * Find the user that an access token belongs to
     */
    async findByToken(accessToken) {
        return await supabaseAdmin.auth.getUser(accessToken)
    },

    /**
     * End the session that an access token belongs to
     */
    async signOut(accessToken) {
        return await supabaseAdmin.auth.admin.signOut(accessToken, 'local')
    },

    /**
     * Send password reset email
     */
    async resetPasswordForEmail(email, redirectUrl) {
        return await createUserClient().auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl,
        })
    },

    /**
     * Set a new password (admin operation). Verify the user first.
     */
    async setPassword(userId, password) {
        return await supabaseAdmin.auth.admin.updateUserById(userId, { password })
    },

    /**
     * Update user profile (display name)
     */
    async updateProfile(userId, updates) {
        return await supabaseAdmin.auth.admin.updateUserById(userId, {
            user_metadata: updates,
        })
    },

    /**
     * Change password with verification (requires current password)
     */
    async changePassword(email, currentPassword, newPassword) {
        const client = createUserClient()
        const { data: signInData, error: signInError } = await client.auth.signInWithPassword({
            email,
            password: currentPassword,
        })

        if (signInError || !signInData.session) {
            return { data: null, error: { message: 'Current password is incorrect' } }
        }

        // This client is now signed in as the user, so it can update the password
        return await client.auth.updateUser({ password: newPassword })
    },

    /**
     * Delete user account (admin operation)
     */
    async deleteAccount(userId) {
        return await supabaseAdmin.auth.admin.deleteUser(userId)
    },
}

export default User
