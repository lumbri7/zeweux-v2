const prisma = require('../prismaClient')
const { verifyAdminToken } = require('../utils/adminJwt.util')

module.exports = async function adminAuthMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    const parts = authHeader.split(' ')
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    const token = parts[1]
    const decoded = verifyAdminToken(token)
    if (!decoded || decoded.type !== 'ADMIN') {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    const adminId = decoded.adminId
    if (!adminId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    const admin = await prisma.admin.findUnique({ where: { id: adminId } })
    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    // attach minimal admin object to request
    req.admin = {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    }

    return next()
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }
}
