const prisma = require('../prismaClient')
const { format, subDays, startOfDay, endOfDay, startOfMonth, endOfMonth } = require('date-fns')

/**
 * GET /api/admin/dashboard/stats
 * Get dashboard statistics
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date()
    const today = startOfDay(now)
    const thisMonthStart = startOfMonth(now)

    // Get total revenue
    const totalRevenue = await prisma.order.aggregate({
      where: {
        status: {
          in: ['CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED']
        }
      },
      _sum: {
        totalAmount: true
      }
    })

    // Get today's revenue
    const todayRevenue = await prisma.order.aggregate({
      where: {
        status: {
          in: ['CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED']
        },
        createdAt: {
          gte: today,
          lte: endOfDay(now)
        }
      },
      _sum: {
        totalAmount: true
      }
    })

    // Get total orders
    const totalOrders = await prisma.order.count()

    // Get today's orders
    const todayOrders = await prisma.order.count({
      where: {
        createdAt: {
          gte: today,
          lte: endOfDay(now)
        }
      }
    })

    // Get total customers
    const totalCustomers = await prisma.user.count({
      where: {
        isGuest: false,
        emailVerified: true
      }
    })

    // Get new customers this month
    const newCustomersThisMonth = await prisma.user.count({
      where: {
        isGuest: false,
        emailVerified: true,
        createdAt: {
          gte: thisMonthStart
        }
      }
    })

    // Get total products
    const totalProducts = await prisma.product.count()

    // Get low stock products
    const lowStockProducts = await prisma.product.count({
      where: {
        stock: {
          lte: 10,
          not: null
        }
      }
    })

    // Get pending orders
    const pendingOrders = await prisma.order.count({
      where: {
        status: 'PENDING'
      }
    })

    res.json({
      success: true,
      data: {
        revenue: {
          total: totalRevenue._sum.totalAmount || 0,
          today: todayRevenue._sum.totalAmount || 0
        },
        orders: {
          total: totalOrders,
          today: todayOrders,
          pending: pendingOrders
        },
        customers: {
          total: totalCustomers,
          newThisMonth: newCustomersThisMonth
        },
        products: {
          total: totalProducts,
          lowStock: lowStockProducts
        }
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/admin/dashboard/sales-chart
 * Get sales chart data
 */
exports.getSalesChart = async (req, res, next) => {
  try {
    const { period = '30' } = req.query // days
    const days = parseInt(period)
    const now = new Date()
    const startDate = subDays(now, days)

    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate
        },
        status: {
          in: ['CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED']
        }
      },
      select: {
        createdAt: true,
        totalAmount: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    // Group by date
    const salesData = {}
    for (let i = 0; i < days; i++) {
      const date = format(subDays(now, i), 'yyyy-MM-dd')
      salesData[date] = 0
    }

    orders.forEach(order => {
      const date = format(order.createdAt, 'yyyy-MM-dd')
      if (salesData.hasOwnProperty(date)) {
        salesData[date] += order.totalAmount
      }
    })

    // Convert to array format
    const chartData = Object.entries(salesData)
      .map(([date, amount]) => ({
        date,
        amount
      }))
      .reverse() // Oldest to newest

    res.json({
      success: true,
      data: {
        chartData,
        period: days
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/admin/dashboard/revenue-chart
 * Get revenue chart data
 */
exports.getRevenueChart = async (req, res, next) => {
  try {
    const { period = '12' } = req.query // months
    const months = parseInt(period)
    const now = new Date()

    const revenueData = []
    for (let i = 0; i < months; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStart = startOfMonth(date)
      const monthEnd = endOfMonth(date)

      const revenue = await prisma.order.aggregate({
        where: {
          createdAt: {
            gte: monthStart,
            lte: monthEnd
          },
          status: {
            in: ['CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED']
          }
        },
        _sum: {
          totalAmount: true
        }
      })

      revenueData.push({
        month: format(date, 'MMM yyyy'),
        revenue: revenue._sum.totalAmount || 0
      })
    }

    res.json({
      success: true,
      data: {
        chartData: revenueData.reverse(), // Oldest to newest
        period: months
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/admin/dashboard/top-products
 * Get top selling products
 */
exports.getTopProducts = async (req, res, next) => {
  try {
    const { limit = '10' } = req.query

    const topProducts = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: {
        quantity: true
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: parseInt(limit)
    })

    // Get product details
    const productIds = topProducts.map(item => item.productId)
    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds
        }
      },
      select: {
        id: true,
        name: true,
        images: true,
        category: true,
        sellingPrice: true
      }
    })

    // Combine data
    const result = topProducts.map(item => {
      const product = products.find(p => p.id === item.productId)
      return {
        product,
        totalSold: item._sum.quantity || 0
      }
    })

    res.json({
      success: true,
      data: result
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/admin/dashboard/recent-orders
 * Get recent orders
 */
exports.getRecentOrders = async (req, res, next) => {
  try {
    const { limit = '10' } = req.query

    const recentOrders = await prisma.order.findMany({
      select: {
        id: true,
        orderId: true,
        status: true,
        totalAmount: true,
        paymentMode: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            items: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: parseInt(limit)
    })

    res.json({
      success: true,
      data: recentOrders
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/admin/dashboard/customer-growth
 * Get customer growth data
 */
exports.getCustomerGrowth = async (req, res, next) => {
  try {
    const { period = '30' } = req.query // days
    const days = parseInt(period)
    const now = new Date()
    const startDate = subDays(now, days)

    const customers = await prisma.user.findMany({
      where: {
        isGuest: false,
        emailVerified: true,
        createdAt: {
          gte: startDate
        }
      },
      select: {
        createdAt: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    // Group by date
    const customerData = {}
    for (let i = 0; i < days; i++) {
      const date = format(subDays(now, i), 'yyyy-MM-dd')
      customerData[date] = 0
    }

    customers.forEach(customer => {
      const date = format(customer.createdAt, 'yyyy-MM-dd')
      if (customerData.hasOwnProperty(date)) {
        customerData[date] += 1
      }
    })

    // Convert to array format
    const chartData = Object.entries(customerData)
      .map(([date, count]) => ({
        date,
        count
      }))
      .reverse() // Oldest to newest

    res.json({
      success: true,
      data: {
        chartData,
        period: days
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * GET /api/admin/dashboard/order-status-stats
 * Get order status statistics
 */
exports.getOrderStatusStats = async (req, res, next) => {
  try {
    const orderStats = await prisma.order.groupBy({
      by: ['status'],
      _count: {
        status: true
      }
    })

    const statusData = orderStats.map(stat => ({
      status: stat.status,
      count: stat._count.status
    }))

    res.json({
      success: true,
      data: statusData
    })
  } catch (error) {
    next(error)
  }
}
