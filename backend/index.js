require('dotenv').config()

const app = require('./app')
const prisma = require('./src/prismaClient')

/* ===============================
   ENV CHECK
================================ */
const PORT = process.env.PORT || 5000

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is missing in .env')
  process.exit(1)
}

/* ===============================
   ROUTES (MUST BE BEFORE SERVER START)
================================ */
// const testRoutes = require('./routes/test')
// app.use('/test', testRoutes)

// routes
const testRoutes = require('./src/routes/test')
app.use('/test', testRoutes)

const publicRoutes = require('./src/routes/public')
app.use('/api/public', publicRoutes)

// Auth routes
const authRoutes = require('./src/routes/auth.routes')
app.use('/api/auth', authRoutes)

// Orders (place order + my orders)
const ordersRoutes = require('./src/routes/orders.routes')
app.use('/api', ordersRoutes)

// Cart routes
const cartRoutes = require('./src/routes/cart.routes')
app.use('/api/cart', cartRoutes)

// Payment routes
const paymentRoutes = require('./src/routes/payment.routes')
app.use('/api/payment', paymentRoutes)

// Profile routes
const profileRoutes = require('./src/routes/profile.routes')
app.use('/api/profile', profileRoutes)

// Review routes
const reviewRoutes = require('./src/routes/review.routes')
app.use('/api/reviews', reviewRoutes)

// Admin auth (login)
const adminAuthRoutes = require('./src/routes/adminAuth.routes')
app.use('/api/admin', adminAuthRoutes)

// Admin dashboard routes
const dashboardRoutes = require('./src/routes/dashboard.routes')
app.use('/api/admin/dashboard', dashboardRoutes)

// Admin protected routes
const adminRoutes = require('./src/routes/admin.routes')
app.use('/api/admin', adminRoutes)

// Admin category routes
const adminCategoriesRoutes = require('./src/routes/adminCategories.routes')
app.use('/api/admin', adminCategoriesRoutes)

// Admin upload routes
const adminUploadRoutes = require('./src/routes/adminUpload')
app.use('/api/admin', adminUploadRoutes)

// Public test route for Cloudinary
app.get('/api/cloud-test', async (req, res) => {
  try {
    console.log('Cloudinary Config Check:');
    console.log('CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME ? 'SET' : 'NOT SET');
    console.log('CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET');
    console.log('CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET');
    
    res.status(200).json({ 
      success: true, 
      message: 'Cloudinary config check', 
      config: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME ? 'SET' : 'NOT SET',
        apiKey: process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET',
        apiSecret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET'
      }
    });
  } catch (error) {
    console.error('Cloudinary Config Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Cloudinary config error', 
      error: error.message
    });
  }
});

// Simple public test
app.get('/api/test', (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: 'Server is working',
    timestamp: new Date().toISOString()
  });
});

// ✅ 404 — MUST BE AFTER ALL ROUTES
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  })
})

// ✅ global error handler (optional)
app.use((err, req, res, next) => {
  console.error('❌ Error:', err)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  })
})

/* ===============================
   START SERVER
================================ */
async function startServer() {
  try {
    // Prisma DB connection test
    await prisma.$connect()
    console.log('Database connect ho gya bhai')

    app.listen(PORT, () => {
      console.log(`API iss vale port par hai = http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

startServer()

/* ===============================
   GRACEFUL SHUTDOWN
================================ */
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down...')
  await prisma.$disconnect()
  process.exit(0)
})