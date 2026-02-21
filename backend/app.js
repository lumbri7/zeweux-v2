const express = require('express')
const cors = require('cors')
const morgan = require('morgan')

const app = express()

/* ===============================
   GLOBAL MIDDLEWARES
================================ */
app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://localhost:9002',
      'https://zeweux.com',
      'https://www.zeweux.com',
      'https://zeweux-q7f3-git-main-nitins-projects-42c8c67a.vercel.app/',
      'https://zeweux-q7f3-ozut34u50-nitins-projects-42c8c67a.vercel.app/'
    ],
    credentials: true,
  })
)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
}

/* ===============================
   HEALTH CHECK
================================ */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Zeweux API is running 🚀',
    time: new Date().toISOString(),
  })
})

/* ===============================
   DO NOT PUT 404 OR ERROR HANDLER HERE
================================ */

module.exports = app