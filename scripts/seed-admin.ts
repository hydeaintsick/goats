import { PrismaClient, UserRole } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const adminEmail = "admin@goats.com"
  const adminPassword = "azertyuiop"
  const hashedPassword = await bcrypt.hash(adminPassword, 10)

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: UserRole.ADMIN,
      password: hashedPassword,
    },
    create: {
      email: adminEmail,
      password: hashedPassword,
      title: "Mr",
      firstName: "Admin",
      lastName: "GOATS",
      dateOfBirth: new Date("1990-01-01"),
      location: "Paris, France",
      role: UserRole.ADMIN,
    },
  })

  console.log("✅ Admin user created/updated successfully!")
  console.log(`   Email: ${admin.email}`)
  console.log(`   Password: ${adminPassword}`)
  console.log(`   Role: ${admin.role}`)
}

main()
  .catch((e) => {
    console.error("❌ Error seeding admin:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
