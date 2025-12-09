import { Router } from 'express'
import {
    login,
    signup,
    logout,
    forgotPassword,
    resetPassword,
} from '../controllers/authController.js'

const router = Router()

// POST /api/auth/login - Login with email and password
router.post('/login', login)

// POST /api/auth/signup - Create a new user account
router.post('/signup', signup)

// POST /api/auth/logout - Logout the current user
router.post('/logout', logout)

// POST /api/auth/forgot-password - Send password reset email
router.post('/forgot-password', forgotPassword)

// POST /api/auth/reset-password - Reset password with token
router.post('/reset-password', resetPassword)

export default router
