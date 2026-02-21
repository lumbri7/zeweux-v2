/**
 * Admin customers: list all users (customers) with order stats.
 */
const prisma = require('../prismaClient')

/**
 * GET /api/admin/customers — List all customers (users) with order count and total spend.
 */
exports.getCustomers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        orders: { select: { id: true, totalAmount: true } },
        addresses: true,
      },
    })

    const data = users.map((u) => ({
      id: u.id,
      customerId: u.customerId,
      name: u.name,
      email: u.email,
      phone: u.phone,
      totalOrders: u.orders.length,
      totalSpend: u.orders.reduce((sum, o) => sum + o.totalAmount, 0),
      isGuest: u.isGuest,
      addresses: u.addresses,
      lastLogin: u.lastLoginAt,
    }))

    res.status(200).json({
      success: true,
      data,
    })
  } catch (error) {
    console.error('❌ Admin get customers error:', error)
    next(error)
  }
}
