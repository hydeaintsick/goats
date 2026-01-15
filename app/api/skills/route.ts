import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { SkillLevel } from "@prisma/client"

const createSkillSchema = z.object({
  technologyId: z.string(),
  level: z.nativeEnum(SkillLevel),
})

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user with skills
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        firstName: true,
        lastName: true,
        location: true,
        profilePhoto: true,
        dailyRate: true,
        skills: {
          include: {
            technology: true,
          },
          orderBy: [
            { isMainSkill: "desc" },
            { level: "desc" },
            { unlockedAt: "desc" },
          ],
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get main skills (either marked as main or top 3 by level)
    const mainSkills = user.skills
      .filter((skill) => skill.isMainSkill)
      .slice(0, 3)

    const topSkillsByLevel =
      mainSkills.length < 3
        ? user.skills
            .filter((skill) => !skill.isMainSkill)
            .sort((a, b) => {
              const levelOrder: Record<SkillLevel, number> = {
                I: 1,
                II: 2,
                III: 3,
                IV: 4,
                V: 5,
              }
              return levelOrder[b.level] - levelOrder[a.level]
            })
            .slice(0, 3 - mainSkills.length)
        : []

    const allMainSkills = [...mainSkills, ...topSkillsByLevel].slice(0, 3)

    return NextResponse.json({
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        location: user.location,
        profilePhoto: user.profilePhoto,
        dailyRate: user.dailyRate,
      },
      mainSkills: allMainSkills.map((skill) => ({
        id: skill.id,
        technologyName: skill.technology.name,
        level: skill.level,
        category: skill.technology.category,
      })),
      allSkills: user.skills.map((skill) => ({
        id: skill.id,
        technologyName: skill.technology.name,
        level: skill.level,
        category: skill.technology.category,
        unlockedAt: skill.unlockedAt.toISOString(),
      })),
    })
  } catch (error) {
    console.error("Get skills error:", error)
    return NextResponse.json(
      { error: "Error retrieving skills" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = createSkillSchema.parse(body)

    // Check if skill already exists at this level
    const existingSkill = await prisma.userSkill.findUnique({
      where: {
        userId_technologyId_level: {
          userId: session.user.id,
          technologyId: validatedData.technologyId,
          level: validatedData.level,
        },
      },
    })

    if (existingSkill) {
      return NextResponse.json(
        { error: "Skill already exists at this level" },
        { status: 400 }
      )
    }

    // Create the skill
    const skill = await prisma.userSkill.create({
      data: {
        userId: session.user.id,
        technologyId: validatedData.technologyId,
        level: validatedData.level,
        unlockedAt: new Date(),
      },
      include: {
        technology: true,
      },
    })

    return NextResponse.json({
      success: true,
      skill: {
        technologyName: skill.technology.name,
        level: skill.level,
        category: skill.technology.category,
        unlockedAt: skill.unlockedAt.toISOString(),
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Create skill error:", error)
    return NextResponse.json(
      { error: "Error creating skill" },
      { status: 500 }
    )
  }
}
