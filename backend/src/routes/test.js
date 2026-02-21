const express = require('express')
const prisma = require('../prismaClient')

const router = express.Router()

router.get('/db', async (req, res) => {
  await prisma.$queryRaw`SELECT 1`
  res.json({ ok: true })
})

module.exports = router