const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createSuperAdmin() {
  const email = "nitinkumar788909@gmail.com"; // baad m change krunga
  const password = "Nitin@4243";     // ye bhi

  const existing = await prisma.admin.findUnique({
    where: { email },
  });

  if (existing) {
    console.log("❌ Super Admin already exists");
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.admin.create({
    data: {
      email,
      password: hashedPassword,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  console.log("✅ Super Admin created successfully");
  console.log("📧 Email:", email);
  console.log("🔑 Password:", password);
}

createSuperAdmin()
  .catch(console.error)
  .finally(() => prisma.$disconnect());