const prisma = require('../prismaClient')
const { validateEmail, validatePhone } = require('../utils/validators.util')

/**
 * GET /api/profile
 * Get user profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        customerId: true,
        name: true,
        email: true,
        phone: true,
        emailVerified: true,
        isGuest: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            orders: true,
            addresses: true,
            reviews: true
          }
        }
      }
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      data: user
    })
  } catch (error) {
    next(error)
  }
}

/**
 * PUT /api/profile
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { name, email, phone } = req.body

    // Build update object
    const updateData = {}
    
    if (name) {
      updateData.name = name.trim()
    }

    if (email) {
      const emailValidation = validateEmail(email)
      if (!emailValidation.success) {
        return res.status(400).json({
          success: false,
          message: emailValidation.error
        })
      }
      
      // Check if email is already taken by another user
      const existingUser = await prisma.user.findFirst({
        where: {
          email: emailValidation.email,
          id: { not: userId }
        }
      })

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken'
        })
      }

      updateData.email = emailValidation.email
    }

    if (phone) {
      const phoneValidation = validatePhone(phone)
      if (!phoneValidation.success) {
        return res.status(400).json({
          success: false,
          message: phoneValidation.error
        })
      }

      // Check if phone is already taken by another user
      const existingUser = await prisma.user.findFirst({
        where: {
          phone,
          id: { not: userId }
        }
      })

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Phone number is already taken'
        })
      }

      updateData.phone = phone
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        customerId: true,
        name: true,
        email: true,
        phone: true,
        emailVerified: true,
        updatedAt: true
      }
    })

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/profile/addresses
 * Get user addresses
 */
exports.getAddresses = async (req, res, next) => {
  try {
    const userId = req.user.id

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })

    res.json({
      success: true,
      data: addresses
    })
  } catch (error) {
    next(error)
  }
}

/**
 * POST /api/profile/addresses
 * Add new address
 */
exports.addAddress = async (req, res, next) => {
  try {
    const userId = req.user.id
    const {
      fullName,
      phone,
      address1,
      address2,
      city,
      state,
      pincode,
      country = 'India',
      isDefault = false
    } = req.body

    // Validation
    if (!fullName || !phone || !address1 || !city || !state || !pincode) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      })
    }

    // If this is set as default, unset other default addresses
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false }
      })
    }

    const newAddress = await prisma.address.create({
      data: {
        userId,
        fullName: fullName.trim(),
        phone,
        address1: address1.trim(),
        address2: address2?.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        country: country.trim(),
        isDefault
      }
    })

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: newAddress
    })
  } catch (error) {
    next(error)
  }
}

/**
 * PUT /api/profile/addresses/:addressId
 * Update address
 */
exports.updateAddress = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { addressId } = req.params
    const {
      fullName,
      phone,
      address1,
      address2,
      city,
      state,
      pincode,
      country,
      isDefault
    } = req.body

    // Check if address belongs to user
    const existingAddress = await prisma.address.findFirst({
      where: { id: addressId, userId }
    })

    if (!existingAddress) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      })
    }

    // If this is set as default, unset other default addresses
    if (isDefault) {
      await prisma.address.updateMany({
        where: { 
          userId,
          id: { not: addressId }
        },
        data: { isDefault: false }
      })
    }

    // Build update data
    const updateData = {}
    if (fullName !== undefined) updateData.fullName = fullName.trim()
    if (phone !== undefined) updateData.phone = phone
    if (address1 !== undefined) updateData.address1 = address1.trim()
    if (address2 !== undefined) updateData.address2 = address2?.trim()
    if (city !== undefined) updateData.city = city.trim()
    if (state !== undefined) updateData.state = state.trim()
    if (pincode !== undefined) updateData.pincode = pincode.trim()
    if (country !== undefined) updateData.country = country.trim()
    if (isDefault !== undefined) updateData.isDefault = isDefault

    const updatedAddress = await prisma.address.update({
      where: { id: addressId },
      data: updateData
    })

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: updatedAddress
    })
  } catch (error) {
    next(error)
  }
}

/**
 * DELETE /api/profile/addresses/:addressId
 * Delete address
 */
exports.deleteAddress = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { addressId } = req.params

    // Check if address belongs to user
    const existingAddress = await prisma.address.findFirst({
      where: { id: addressId, userId }
    })

    if (!existingAddress) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      })
    }

    await prisma.address.delete({
      where: { id: addressId }
    })

    res.json({
      success: true,
      message: 'Address deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/profile/wishlist
 * Get user wishlist
 */
exports.getWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id

    // For now, return empty wishlist
    // In future, this would fetch from a wishlist table
    res.json({
      success: true,
      data: {
        items: [],
        count: 0
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * POST /api/profile/wishlist/:productId
 * Add product to wishlist
 */
exports.addToWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { productId } = req.params

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true }
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    // For now, just return success
    // In future, this would add to wishlist table
    res.json({
      success: true,
      message: 'Product added to wishlist successfully',
      data: { productId }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * DELETE /api/profile/wishlist/:productId
 * Remove product from wishlist
 */
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { productId } = req.params

    // For now, just return success
    // In future, this would remove from wishlist table
    res.json({
      success: true,
      message: 'Product removed from wishlist successfully',
      data: { productId }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/profile/orders
 * Get user orders with pagination
 */
exports.getOrders = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { page = 1, limit = 10, status } = req.query

    const take = Math.min(parseInt(limit), 50)
    const skip = (parseInt(page) - 1) * take

    const where = { userId }
    if (status) {
      where.status = status
    }

    const [orders, totalCount] = await Promise.all([
      prisma.order.findMany({
        where,
        select: {
          id: true,
          orderId: true,
          status: true,
          paymentMode: true,
          totalAmount: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              items: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take,
        skip
      }),
      prisma.order.count({ where })
    ])

    const totalPages = Math.ceil(totalCount / take)

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalCount,
          limit: take
        }
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/profile/orders/:orderId
 * Get specific order details
 */
exports.getOrderDetails = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { orderId } = req.params

    const order = await prisma.order.findFirst({
      where: { 
        id: orderId,
        userId 
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true,
                category: true
              }
            }
          }
        },
        payment: {
          select: {
            id: true,
            status: true,
            amount: true,
            razorpayPaymentId: true,
            createdAt: true
          }
        }
      }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    res.json({
      success: true,
      data: order
    })
  } catch (error) {
    next(error)
  }
}
