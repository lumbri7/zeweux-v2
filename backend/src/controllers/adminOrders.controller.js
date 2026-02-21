/**
 * Admin orders: list all orders with items and user for dashboard/orders page.
 */
const prisma = require('../prismaClient')

/**
 * GET /api/admin/orders — List all orders (admin).
 */
exports.getOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, customerId: true } },
        items: { include: { product: true } },
      },
    })

    res.status(200).json({
      success: true,
      data: orders,
    })
  } catch (error) {
    console.error('❌ Admin get orders error:', error)
    next(error)
  }
}
