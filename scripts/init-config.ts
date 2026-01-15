import { PrismaClient, SkillLevel } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const defaultConfig = {
    I: 10,
    II: 10,
    III: 10,
    IV: 10,
    V: 10,
  }

  const config = await prisma.appConfig.upsert({
    where: { key: "questionsPerLevel" },
    update: {
      value: defaultConfig,
    },
    create: {
      key: "questionsPerLevel",
      value: defaultConfig,
    },
  })

  console.log("✅ Configuration initialized successfully!")
  console.log("   Questions per level:")
  ;(Object.keys(defaultConfig) as SkillLevel[]).forEach((level) => {
    const value = (config.value as Record<SkillLevel, number>)[level]
    console.log(`   - Level ${level}: ${value} questions`)
  })
}

main()
  .catch((e) => {
    console.error("❌ Error initializing config:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
