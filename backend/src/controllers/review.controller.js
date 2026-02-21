const prisma = require('../prismaClient')

/**
 * GET /api/reviews/product/:productId
 * Get reviews for a product
 */
exports.getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params
    const { page = 1, limit = 10, rating } = req.query

    const take = Math.min(parseInt(limit), 50)
    const skip = (parseInt(page) - 1) * take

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

    const where = { productId }
    if (rating) {
      where.rating = parseInt(rating)
    }

    const [reviews, totalCount] = await Promise.all([
      prisma.review.findMany({
        where,
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take,
        skip
      }),
      prisma.review.count({ where })
    ])

    // Calculate rating summary
    const ratingSummary = await prisma.review.groupBy({
      by: ['rating'],
      where: { productId },
      _count: {
        rating: true
      }
    })

    const averageRating = await prisma.review.aggregate({
      where: { productId },
      _avg: {
        rating: true
      },
      _count: {
        rating: true
      }
    })

    // Build rating distribution
    const ratingDistribution = [1, 2, 3, 4, 5].map(rating => {
      const found = ratingSummary.find(item => item.rating === rating)
      return {
        rating,
        count: found?._count.rating || 0
      }
    }).reverse() // 5 stars first

    const totalPages = Math.ceil(totalCount / take)

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalCount,
          limit: take
        },
        summary: {
          averageRating: averageRating._avg.rating || 0,
          totalReviews: averageRating._count.rating || 0,
          distribution: ratingDistribution
        }
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * POST /api/reviews
 * Add a review (requires authentication)
 */
exports.addReview = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { productId, rating, comment } = req.body

    // Validation
    if (!productId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Product ID, rating, and comment are required'
      })
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      })
    }

    if (comment.length < 10 || comment.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Comment must be between 10 and 1000 characters'
      })
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true }
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    // Check if user has already reviewed this product
    const existingReview = await prisma.review.findUnique({
      where: {
        userId_productId: {
          userId,
          productId
        }
      }
    })

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product'
      })
    }

    // Create review
    const newReview = await prisma.review.create({
      data: {
        userId,
        productId,
        rating: parseInt(rating),
        comment: comment.trim()
      },
      include: {
        user: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: newReview
    })
  } catch (error) {
    next(error)
  }
}

/**
 * PUT /api/reviews/:reviewId
 * Update a review (requires authentication)
 */
exports.updateReview = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { reviewId } = req.params
    const { rating, comment } = req.body

    // Validation
    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      })
    }

    if (comment && (comment.length < 10 || comment.length > 1000)) {
      return res.status(400).json({
        success: false,
        message: 'Comment must be between 10 and 1000 characters'
      })
    }

    // Check if review exists and belongs to user
    const existingReview = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId
      }
    })

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      })
    }

    // Build update data
    const updateData = {}
    if (rating !== undefined) updateData.rating = parseInt(rating)
    if (comment !== undefined) updateData.comment = comment.trim()

    // Update review
    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: updatedReview
    })
  } catch (error) {
    next(error)
  }
}

/**
 * DELETE /api/reviews/:reviewId
 * Delete a review (requires authentication)
 */
exports.deleteReview = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { reviewId } = req.params

    // Check if review exists and belongs to user
    const existingReview = await prisma.review.findFirst({
      where: {
        id: reviewId,
        userId
      }
    })

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      })
    }

    await prisma.review.delete({
      where: { id: reviewId }
    })

    res.json({
      success: true,
      message: 'Review deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/reviews/my-reviews
 * Get current user's reviews (requires authentication)
 */
exports.getUserReviews = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { page = 1, limit = 10, rating } = req.query

    const take = Math.min(parseInt(limit), 50)
    const skip = (parseInt(page) - 1) * take

    const where = { userId }
    if (rating) {
      where.rating = parseInt(rating)
    }

    const [reviews, totalCount] = await Promise.all([
      prisma.review.findMany({
        where,
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          updatedAt: true,
          product: {
            select: {
              id: true,
              name: true,
              images: true,
              category: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take,
        skip
      }),
      prisma.review.count({ where })
    ])

    const totalPages = Math.ceil(totalCount / take)

    res.json({
      success: true,
      data: {
        reviews,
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
