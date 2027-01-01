import { Router } from 'express'
import {
    login,
    signup,
    getCurrentUser,
    logout,
    forgotPassword,
    resetPassword,
    updateProfile,
    changePassword,
    deleteHistory,
    deleteAccount,
} from '../controllers/authController.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

// POST /api/auth/login - Login with email and password
router.post('/login', login)

// POST /api/auth/signup - Create a new user account
router.post('/signup', signup)

// GET /api/auth/me - Get the current user
router.get('/me', requireAuth, getCurrentUser)

// POST /api/auth/logout - Logout the current user
router.post('/logout', requireAuth, logout)

// POST /api/auth/forgot-password - Send password reset email
router.post('/forgot-password', forgotPassword)

// POST /api/auth/reset-password - Reset password with token
router.post('/reset-password', resetPassword)

// PUT /api/auth/profile - Update user profile (display name)
router.put('/profile', requireAuth, updateProfile)

// POST /api/auth/change-password - Change password with verification
router.post('/change-password', requireAuth, changePassword)

// DELETE /api/auth/history - Delete all diagnosis history
router.delete('/history', requireAuth, deleteHistory)

// DELETE /api/auth/account - Delete user account
router.delete('/account', requireAuth, deleteAccount)

export default router
