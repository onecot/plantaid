import User from '../models/User.js'

/**
 * Verify the "Authorization: Bearer <token>" header and set req.user.
 * Controllers must take the user ID from req.user, never from the request.
 */
export async function requireAuth(req, res, next) {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1]

    if (!token) {
        return res.status(401).json({
            success: false,
            error: { message: 'Please log in to continue', code: 'UNAUTHENTICATED' },
        })
    }

    const { data, error } = await User.findByToken(token)

    if (error || !data?.user) {
        return res.status(401).json({
            success: false,
            error: { message: 'Your session has expired. Please log in again', code: 'INVALID_TOKEN' },
        })
    }

    req.user = data.user
    req.accessToken = token
    next()
}
