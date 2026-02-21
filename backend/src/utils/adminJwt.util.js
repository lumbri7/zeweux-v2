const jwt = require('jsonwebtoken')

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'change-admin-secret-in-production'
const ADMIN_JWT_EXPIRY = process.env.ADMIN_JWT_EXPIRY || '7d'

function generateAdminToken(payload) {
  try {
    return jwt.sign(payload, ADMIN_JWT_SECRET, { expiresIn: ADMIN_JWT_EXPIRY })
  } catch (err) {
    throw new Error('Failed to generate admin token')
  }
}

function verifyAdminToken(token) {
  try {
    return jwt.verify(token, ADMIN_JWT_SECRET)
  } catch (err) {
    return null
  }
}

module.exports = {
  generateAdminToken,
  verifyAdminToken,
}
