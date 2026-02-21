require('dotenv').config()
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function test() {
  await prisma.$connect()
  console.log('✅ DB CONNECTED')
  await prisma.$disconnect()
}

test().catch(err => {
  console.error('❌ DB FAILED', err)
})