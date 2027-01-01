import User from '../models/User.js'
import Diagnosis from '../models/Diagnosis.js'

/**
 * Auth Controller - handles authentication-related HTTP requests
 */

/**
 * Login with email and password
 * POST /api/auth/login
 */
export const login = async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase()
    const password = (req.body.password || '').trim()

    if (!email || !password) {
        return res.status(400).json({ error: 'Please enter both email and password' })
    }

    const { data, error } = await User.signIn(email, password)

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
}

/**
 * Create a new user account
 * POST /api/auth/signup
 */
export const signup = async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase()
    const password = (req.body.password || '').trim()
    const name = (req.body.name || '').trim()

    if (!email || !password) {
        return res.status(400).json({ error: 'Please enter both email and password' })
    }

    const { data, error } = await User.signUp(email, password, name)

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
}

/**
 * Get the current user
 * GET /api/auth/me
 */
export const getCurrentUser = (req, res) => {
    res.json({ user: req.user })
}

/**
 * Logout the current user
 * POST /api/auth/logout
 */
export const logout = async (req, res) => {
    const { error } = await User.signOut(req.accessToken)

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: 'Logged out successfully!' })
}

/**
 * Send password reset email
 * POST /api/auth/forgot-password
 */
export const forgotPassword = async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase()

    if (!email) {
        return res.status(400).json({ error: 'Please enter your email address' })
    }

    try {
        // The response is the same whether or not the account exists, so this
        // endpoint cannot be used to find out who has an account.
        const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '')
        const redirectUrl = `${clientUrl}/reset-password`

        const { error } = await User.resetPasswordForEmail(email, redirectUrl)

        if (error) {
            console.error('Reset password error:', error)
            return res.status(500).json({ error: 'Failed to send reset email. Please try again.' })
        }

        res.json({ message: 'If an account exists for this email, a reset link has been sent' })
    } catch (err) {
        console.error('Forgot password error:', err)
        res.status(500).json({ error: 'Failed to send reset email. Please try again.' })
    }
}

/**
 * Reset password with token
 * POST /api/auth/reset-password
 */
export const resetPassword = async (req, res) => {
    const { accessToken, password } = req.body

    if (!accessToken) {
        return res.status(400).json({ error: 'Invalid or expired reset link. Please request a new one.' })
    }

    if (!password || password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' })
    }

    try {
        // The access token from the email link proves who the user is
        const { data, error: tokenError } = await User.findByToken(accessToken)

        if (tokenError || !data?.user) {
            return res.status(400).json({ error: 'Invalid or expired reset link. Please request a new one.' })
        }

        const { error: updateError } = await User.setPassword(data.user.id, password)

        if (updateError) {
            console.error('Password update error:', updateError)
            return res.status(400).json({ error: updateError.message || 'Failed to reset password' })
        }

        res.json({ message: 'Password reset successfully' })
    } catch (err) {
        console.error('Reset password error:', err)
        res.status(500).json({ error: 'Failed to reset password. Please try again.' })
    }
}

/**
 * Update user profile (display name)
 * PUT /api/auth/profile
 */
export const updateProfile = async (req, res) => {
    const { displayName } = req.body

    if (!displayName || !displayName.trim()) {
        return res.status(400).json({ error: 'Display name is required' })
    }

    try {
        const { data, error } = await User.updateProfile(req.user.id, {
            display_name: displayName.trim(),
            full_name: displayName.trim(),
        })

        if (error) {
            console.error('Update profile error:', error)
            return res.status(400).json({ error: error.message || 'Failed to update profile' })
        }

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: data.user
        })
    } catch (err) {
        console.error('Update profile error:', err)
        res.status(500).json({ error: 'Failed to update profile. Please try again.' })
    }
}

/**
 * Change password with current password verification
 * POST /api/auth/change-password
 */
export const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required' })
    }

    if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters long' })
    }

    try {
        const { error } = await User.changePassword(req.user.email, currentPassword, newPassword)

        if (error) {
            return res.status(400).json({ error: error.message || 'Failed to change password' })
        }

        res.json({ success: true, message: 'Password changed successfully' })
    } catch (err) {
        console.error('Change password error:', err)
        res.status(500).json({ error: 'Failed to change password. Please try again.' })
    }
}

/**
 * Delete user account and all associated data
 * DELETE /api/auth/account
 */
export const deleteAccount = async (req, res) => {
    const userId = req.user.id

    try {
        // First delete all user's diagnoses
        const { error: historyError } = await Diagnosis.deleteAllByUserId(userId)

        if (historyError) {
            console.error('Delete account error:', historyError)
            return res.status(400).json({ error: historyError.message || 'Failed to delete account' })
        }

        // Then delete the user account
        const { error } = await User.deleteAccount(userId)

        if (error) {
            console.error('Delete account error:', error)
            return res.status(400).json({ error: error.message || 'Failed to delete account' })
        }

        res.json({ success: true, message: 'Account deleted successfully' })
    } catch (err) {
        console.error('Delete account error:', err)
        res.status(500).json({ error: 'Failed to delete account. Please try again.' })
    }
}

/**
 * Delete all diagnosis history for a user
 * DELETE /api/auth/history
 */
export const deleteHistory = async (req, res) => {
    const userId = req.user.id

    try {
        const { error } = await Diagnosis.deleteAllByUserId(userId)

        if (error) {
            console.error('Delete history error:', error)
            return res.status(400).json({ error: error.message || 'Failed to delete history' })
        }

        res.json({ success: true, message: 'History deleted successfully' })
    } catch (err) {
        console.error('Delete history error:', err)
        res.status(500).json({ error: 'Failed to delete history. Please try again.' })
    }
}
