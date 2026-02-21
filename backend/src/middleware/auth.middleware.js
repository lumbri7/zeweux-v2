const { verifyToken } = require('../utils/jwt.util')

/**
 * Authentication Middleware
 * Verifies JWT token from Authorization header
 * Attaches user data to req.user
 */
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      })
    }

    const token = authHeader.split(' ')[1]

    const decoded = verifyToken(token)

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      })
    }

    // Attach user data to request object
    req.user = decoded
    next()
  } catch (error) {
    console.error('❌ Auth middleware error:', error)
    res.status(401).json({
      success: false,
      message: 'Unauthorized',
    })
  }
}

module.exports = authMiddleware
