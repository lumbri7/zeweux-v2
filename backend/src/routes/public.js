const express = require('express')
const prisma = require('../prismaClient')

const router = express.Router()

router.get('/ping', (req, res) => {
  res.json({
    success: true,
    message: 'Backend reached successfully',
    time: new Date().toISOString(),
  })
})

/**
 * GET /api/public/products
 * Fetch products visible to users (only active products) with advanced filtering
 */
router.get('/products', async (req, res, next) => {
  try {
    const { 
      limit = 20, 
      skip = 0, 
      category, 
      sort = 'trending',
      search,
      minPrice,
      maxPrice,
      sizes,
      colors,
      page = 1
    } = req.query

    // Convert query params to numbers
    const take = Math.min(parseInt(limit), 100) // Max 100 items
    const offset = parseInt(skip) || (parseInt(page) - 1) * take

    // Build where clause
    const where = {
      status: 'active' // Only show active products to users
    }
    
    if (category) {
      where.categoryId = {
        equals: category
      }
    }

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          description: {
            contains: search,
            mode: 'insensitive'
          }
        }
      ]
    }

    if (minPrice || maxPrice) {
      where.sellingPrice = {}
      if (minPrice) where.sellingPrice.gte = parseInt(minPrice)
      if (maxPrice) where.sellingPrice.lte = parseInt(maxPrice)
    }

    // Handle size and color filtering (stored as JSON)
    if (sizes) {
      const sizeArray = Array.isArray(sizes) ? sizes : sizes.split(',')
      where.sizes = {
        path: [],
        string_contains: sizeArray[0] // Simplified JSON filtering
      }
    }

    if (colors) {
      const colorArray = Array.isArray(colors) ? colors : colors.split(',')
      where.colors = {
        path: [],
        string_contains: colorArray[0] // Simplified JSON filtering
      }
    }

    // Build order by clause
    let orderBy = {}
    switch (sort) {
      case 'price-asc':
        orderBy = { sellingPrice: 'asc' }
        break
      case 'price-desc':
        orderBy = { sellingPrice: 'desc' }
        break
      case 'newest':
        orderBy = { createdAt: 'desc' }
        break
      case 'name-asc':
        orderBy = { name: 'asc' }
        break
      case 'name-desc':
        orderBy = { name: 'desc' }
        break
      case 'trending':
      default:
        orderBy = { createdAt: 'desc' }
        break
    }

    // Execute queries in parallel
    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          sku: true,
          categoryId: true,
          category: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          },
          sellingPrice: true,
          originalPrice: true,
          discountPercent: true,
          stock: true,
          sizes: true,
          colors: true,
          images: true,
          isPOD: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy,
        take,
        skip: offset
      }),
      prisma.product.count({ where })
    ])

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / take)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    res.json({
      success: true,
      data: products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount,
        limit: take,
        hasNextPage,
        hasPrevPage
      },
      filters: {
        category,
        search,
        minPrice,
        maxPrice,
        sizes,
        colors,
        sort
      }
    })
  } catch (error) {
    next(error)
  }
})

/**
 * GET /api/public/products/:id
 * Get single product by ID
 */
router.get('/products/:id', async (req, res, next) => {
  try {
    const { id } = req.params

    // Try to find by ID first, then by SKU (only active products)
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { id: id },
          { sku: id }
        ],
        status: 'active' // Only show active products
      },
      select: {
        id: true,
        name: true,
        description: true,
        sku: true,
        status: true,
        categoryId: true,
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        costPrice: true,
        sellingPrice: true,
        originalPrice: true,
        discountPercent: true,
        stock: true,
        sizes: true,
        colors: true,
        images: true,
        isPOD: true,
        gsm: true,
        baseFabric: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    // Get related products (same category)
    const relatedProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        status: 'active'
      },
      select: {
        id: true,
        name: true,
        sellingPrice: true,
        originalPrice: true,
        discountPercent: true,
        images: true,
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      },
      take: 8,
      orderBy: { createdAt: 'desc' }
    })

    res.json({
      success: true,
      data: product
    })
  } catch (error) {
    next(error)
  }
})

/**
 * GET /api/public/categories
 * Get all unique categories
 */
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await prisma.product.findMany({
      select: {
        category: true
      },
      distinct: ['category']
    })

    const categoryList = categories.map(item => item.category).filter(Boolean)

    res.json({
      success: true,
      data: {
        categories: categoryList.sort()
      }
    })
  } catch (error) {
    next(error)
  }
})

/**
 * GET /api/public/search/suggestions
 * Get search suggestions
 */
router.get('/search/suggestions', async (req, res, next) => {
  try {
    const { q = '' } = req.query

    if (q.length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      })
    }

    const products = await prisma.product.findMany({
      where: {
        OR: [
          {
            name: {
              contains: q,
              mode: 'insensitive'
            }
          },
          {
            category: {
              contains: q,
              mode: 'insensitive'
            }
          }
        ]
      },
      select: {
        name: true,
        category: true
      },
      take: 10
    })

    const suggestions = [
      ...new Set([
        ...products.map(p => p.name),
        ...products.map(p => p.category)
      ])
    ].slice(0, 8)

    res.json({
      success: true,
      data: { suggestions }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
