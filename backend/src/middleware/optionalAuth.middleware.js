/**
 * Optional auth: if Bearer token present, verify and set req.user; otherwise continue without user.
 * Used for place-order so we can attach userId when logged in.
 */
const { verifyToken } = require('../utils/jwt.util')

function optionalAuthMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next()
    }
    const token = authHeader.split(' ')[1]
    const decoded = verifyToken(token)
    if (decoded && decoded.id) {
      req.user = decoded
    }
    next()
  } catch {
    next()
  }
}

module.exports = optionalAuthMiddleware
