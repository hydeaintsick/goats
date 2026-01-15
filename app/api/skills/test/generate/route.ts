import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateTest } from "@/lib/mistral"
import { z } from "zod"
import { SkillLevel } from "@prisma/client"

const generateTestSchema = z.object({
  technologyId: z.string(),
  level: z.nativeEnum(SkillLevel),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = generateTestSchema.parse(body)

    // Get technology
    const technology = await prisma.technology.findUnique({
      where: { id: validatedData.technologyId },
    })

    if (!technology) {
      return NextResponse.json(
        { error: "Technology not found" },
        { status: 404 }
      )
    }

    // Check if user already has this level unlocked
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
        { error: "This level is already unlocked" },
        { status: 400 }
      )
    }

    // Check if level I is required
    if (validatedData.level !== "I") {
      const levelISkill = await prisma.userSkill.findUnique({
        where: {
          userId_technologyId_level: {
            userId: session.user.id,
            technologyId: validatedData.technologyId,
            level: "I",
          },
        },
      })

      if (!levelISkill) {
        return NextResponse.json(
          { error: "You must unlock Level I first" },
          { status: 400 }
        )
      }
    }

    // Get question count configuration for this level
    const config = await prisma.appConfig.findUnique({
      where: { key: "questionsPerLevel" },
    })

    // Default to 10 questions if config doesn't exist
    const defaultQuestionCount = 10
    const questionsPerLevel =
      (config?.value as Record<SkillLevel, number>) || {
        I: defaultQuestionCount,
        II: defaultQuestionCount,
        III: defaultQuestionCount,
        IV: defaultQuestionCount,
        V: defaultQuestionCount,
      }

    const questionCount =
      questionsPerLevel[validatedData.level] || defaultQuestionCount

    // Always generate a new test on-demand
    const testData = await generateTest(
      technology.name,
      validatedData.level,
      technology.category,
      questionCount
    )

    // Store test in database for retroactive consultation
    const test = await prisma.test.create({
      data: {
        technologyId: validatedData.technologyId,
        level: validatedData.level,
        questions: testData.questions.map((q) => ({
          title: q.title,
          answers: q.answers.map((a) => ({
            content: a.content,
            isGood: a.isGood,
          })),
        })),
        correctAnswers: testData.questions.map((q) =>
          q.answers.map((a, index) => (a.isGood ? index : -1)).filter((idx) => idx !== -1)
        ),
      },
    })

    // Return test without correct answers (isGood hidden)
    const questions = testData.questions.map((q) => ({
      title: q.title,
      answers: q.answers.map((a) => ({
        content: a.content,
        // isGood is not sent to frontend
      })),
    }))

    return NextResponse.json({
      test: {
        id: test.id,
        technologyName: technology.name,
        level: test.level,
        questions,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Generate test error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error generating test" },
      { status: 500 }
    )
  }
}
