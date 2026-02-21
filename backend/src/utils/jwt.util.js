const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d'

/**
 * Generate JWT token
 * @param {Object} payload - User data to include in token
 * @returns {string} JWT token
 */
function generateToken(payload) {
  try {
    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRY,
    })
    return token
  } catch (error) {
    console.error('❌ Token generation error:', error)
    throw new Error('Failed to generate token')
  }
}

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object|null} Decoded payload or null if invalid
 */
function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    return decoded
  } catch {
    return null
  }
}

/**
 * Decode token without verification (useful for debugging)
 * @param {string} token - JWT token to decode
 * @returns {Object|null} Decoded payload or null if invalid
 */
function decodeToken(token) {
  try {
    const decoded = jwt.decode(token)
    return decoded
  } catch (error) {
    console.error('❌ Token decode error:', error)
    return null
  }
}

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
}
