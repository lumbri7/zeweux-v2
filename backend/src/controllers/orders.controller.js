/**
 * Orders controller: place order (public/guest or user) and get my orders (user).
 * All order creation and listing logic; no UI.
 * Major change: POST /api/orders creates Order + OrderItems; GET /api/orders returns user's orders (auth required).
 */
const prisma = require('../prismaClient')

/**
 * POST /api/orders — Place a new order (guest or logged-in user).
 * Body: { items: [{ productId, quantity, size?, color? }], paymentMode: 'COD'|'PREPAID', totalAmount: number, addressSnapshot: { fullName, phone, address1, address2?, city, state, pincode, country } }, userId?: string }
 */
exports.placeOrder = async (req, res, next) => {
  try {
    const { items, paymentMode, totalAmount, addressSnapshot, userId } = req.body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required',
      })
    }

    if (!['COD', 'PREPAID'].includes(paymentMode)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment mode. Use COD or PREPAID',
      })
    }

    const raw = typeof totalAmount === 'number' ? totalAmount : parseInt(totalAmount, 10)
    const amount = Math.round(Number(raw))
    if (isNaN(amount) || amount < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid total amount is required',
      })
    }

    if (!addressSnapshot || typeof addressSnapshot !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Shipping address (addressSnapshot) is required',
      })
    }

    const { fullName, phone, address1, city, state, pincode, country } = addressSnapshot
    if (!fullName || !phone || !address1 || !city || !state || !pincode || !country) {
      return res.status(400).json({
        success: false,
        message: 'Address must include fullName, phone, address1, city, state, pincode, country',
      })
    }

    // Validate items and resolve product ids
    const orderItems = []
    for (const item of items) {
      const productId = item.productId || item.product?.id
      const quantity = parseInt(item.quantity, 10)
      if (!productId || isNaN(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: 'Each item must have productId and quantity >= 1',
        })
      }
      const product = await prisma.product.findUnique({ where: { id: productId } })
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product not found: ${productId}`,
        })
      }
      orderItems.push({
        productId,
        quantity,
        size: item.size || null,
        color: item.color || null,
        podConfig: item.podConfig || null,
      })
    }

    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

    const order = await prisma.order.create({
      data: {
        orderId,
        userId: userId || null,
        status: 'PENDING',
        paymentMode,
        totalAmount: amount,
        addressSnapshot,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: { include: { product: true } },
      },
    })

    if (paymentMode === 'PREPAID') {
      await prisma.payment.create({
        data: {
          orderId: order.id,
          amount,
          status: 'PENDING',
        },
      })
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: {
        id: order.id,
        orderId: order.orderId,
        status: order.status,
        totalAmount: order.totalAmount,
      },
    })
  } catch (error) {
    console.error('❌ Place order error:', error)
    next(error)
  }
}

/**
 * GET /api/orders — Get orders for the authenticated user.
 */
exports.getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      })
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { product: true } },
      },
    })

    res.status(200).json({
      success: true,
      data: orders,
    })
  } catch (error) {
    console.error('❌ Get my orders error:', error)
    next(error)
  }
}
