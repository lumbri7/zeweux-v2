const prisma = require('../prismaClient')
const { validateCartInput } = require('../utils/validators.util')

/**
 * GET /api/cart
 * Get user's cart with items
 */
exports.getCart = async (req, res, next) => {
  try {
    const userId = req.user.id

    // Get cart items from database (we'll use a temporary approach since cart table doesn't exist yet)
    // For now, we'll return an empty cart structure
    const cart = {
      id: `cart_${userId}`,
      userId,
      items: [],
      totalAmount: 0,
      totalItems: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    res.json({
      success: true,
      data: cart
    })
  } catch (error) {
    next(error)
  }
}

/**
 * POST /api/cart/add
 * Add item to cart
 */
exports.addToCart = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { productId, quantity = 1, size, color } = req.body

    // Validation
    const validation = validateCartInput({ productId, quantity, size, color })
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error
      })
    }

    // Check if product exists and is in stock
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        sellingPrice: true,
        stock: true,
        images: true,
        sizes: true,
        colors: true
      }
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    if (product.stock !== null && product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock'
      })
    }

    // Validate size and color if provided
    if (size && product.sizes && !product.sizes.includes(size)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid size selected'
      })
    }

    if (color && product.colors && !product.colors.includes(color)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid color selected'
      })
    }

    // For now, return success response (actual cart implementation would use database)
    res.json({
      success: true,
      message: 'Item added to cart successfully',
      data: {
        productId,
        quantity,
        size,
        color,
        product: {
          id: product.id,
          name: product.name,
          price: product.sellingPrice,
          images: product.images
        }
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * PUT /api/cart/update
 * Update cart item quantity
 */
exports.updateCartItem = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { productId, quantity, size, color } = req.body

    // Validation
    const validation = validateCartInput({ productId, quantity, size, color })
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error
      })
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      })
    }

    // Check if product exists and has sufficient stock
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { stock: true }
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    if (product.stock !== null && product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock'
      })
    }

    res.json({
      success: true,
      message: 'Cart item updated successfully',
      data: {
        productId,
        quantity,
        size,
        color
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * DELETE /api/cart/remove/:productId
 * Remove item from cart
 */
exports.removeFromCart = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { productId } = req.params
    const { size, color } = req.query

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      })
    }

    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      data: {
        productId,
        size,
        color
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * DELETE /api/cart/clear
 * Clear entire cart
 */
exports.clearCart = async (req, res, next) => {
  try {
    const userId = req.user.id

    res.json({
      success: true,
      message: 'Cart cleared successfully'
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/cart/count
 * Get total number of items in cart
 */
exports.getCartCount = async (req, res, next) => {
  try {
    const userId = req.user.id

    // For now, return 0 (actual implementation would count items in database)
    const count = 0

    res.json({
      success: true,
      data: {
        count,
        userId
      }
    })
  } catch (error) {
    next(error)
  }
}
