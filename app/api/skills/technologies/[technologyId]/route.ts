import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: { technologyId: string } | Promise<{ technologyId: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Handle both sync and async params (Next.js 16.1.2 vs newer versions)
    let technologyId: string
    if (params instanceof Promise) {
      const resolved = await params
      technologyId = resolved.technologyId
    } else {
      technologyId = params.technologyId
    }

    if (!technologyId || typeof technologyId !== "string") {
      console.error("Invalid technologyId:", technologyId, "params:", params)
      return NextResponse.json(
        { error: "Technology ID is required", received: technologyId },
        { status: 400 }
      )
    }

    console.log("Looking for technology with ID:", technologyId)

    const technology = await prisma.technology.findUnique({
      where: { id: technologyId },
      include: {
        userSkills: {
          where: { userId: session.user.id },
          orderBy: { level: "desc" },
        },
      },
    })

    console.log("Technology found:", technology ? technology.name : "NOT FOUND")

    if (!technology) {
      // Try to find by name as fallback (in case ID format is wrong)
      const allTechs = await prisma.technology.findMany({ take: 5 })
      console.log("Sample technologies in DB:", allTechs.map((t) => ({ id: t.id, name: t.name })))

      return NextResponse.json(
        { error: "Technology not found", technologyId },
        { status: 404 }
      )
    }

    // Get highest level unlocked
    const highestSkill = technology.userSkills[0] || null

    // Determine next level to test
    let nextLevel: string | null = null
    if (!highestSkill) {
      nextLevel = "I"
    } else {
      const levelOrder: Record<string, number> = {
        I: 1,
        II: 2,
        III: 3,
        IV: 4,
        V: 5,
      }
      const currentLevelNum = levelOrder[highestSkill.level] || 0
      if (currentLevelNum < 5) {
        const nextLevels: Record<number, string> = {
          1: "II",
          2: "III",
          3: "IV",
          4: "V",
        }
        nextLevel = nextLevels[currentLevelNum] || null
      }
    }

    return NextResponse.json({
      technology: {
        id: technology.id,
        name: technology.name,
        category: technology.category,
      },
      currentLevel: highestSkill
        ? {
            level: highestSkill.level,
            unlockedAt: highestSkill.unlockedAt.toISOString(),
          }
        : null,
      nextLevel,
      canTest: nextLevel !== null,
    })
  } catch (error) {
    console.error("Get technology details error:", error)
    return NextResponse.json(
      { error: "Error retrieving technology details" },
      { status: 500 }
    )
  }
}
