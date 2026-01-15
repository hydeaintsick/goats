import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const submitTestSchema = z.object({
  testId: z.string(),
  answers: z.array(
    z.object({
      questionIndex: z.number(),
      selectedAnswers: z.array(z.number()),
    })
  ),
  tabSwitches: z.number().default(0),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = submitTestSchema.parse(body)

    // Get test
    const test = await prisma.test.findUnique({
      where: { id: validatedData.testId },
      include: {
        technology: true,
      },
    })

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 })
    }

    const questions = test.questions as any[]

    // Calculate score based on new structure
    let correctCount = 0
    const answerResults = validatedData.answers.map((answer) => {
      const question = questions[answer.questionIndex]
      if (!question) {
        return {
          questionIndex: answer.questionIndex,
          isCorrect: false,
          userAnswers: answer.selectedAnswers,
          correctAnswers: [],
        }
      }

      // Get correct answer indices from the question structure
      const correctAnswerIndices = question.answers
        .map((a: any, index: number) => (a.isGood ? index : -1))
        .filter((idx: number) => idx !== -1)

      const userAnswers = answer.selectedAnswers.sort()
      const expectedSorted = [...correctAnswerIndices].sort()

      // Question is correct if user selected exactly the correct answers
      const isCorrect =
        userAnswers.length === expectedSorted.length &&
        userAnswers.every((val, idx) => val === expectedSorted[idx])

      if (isCorrect) {
        correctCount++
      }

      return {
        questionIndex: answer.questionIndex,
        isCorrect,
        userAnswers,
        correctAnswers: correctAnswerIndices,
      }
    })

    const score = (correctCount / questions.length) * 100
    const passed = score >= 80

    // Create test attempt
    await prisma.testAttempt.create({
      data: {
        userId: session.user.id,
        testId: test.id,
        answers: validatedData.answers,
        score,
        passed,
        tabSwitches: validatedData.tabSwitches,
        completedAt: new Date(),
      },
    })

    // If passed, unlock the skill
    if (passed) {
      await prisma.userSkill.upsert({
        where: {
          userId_technologyId_level: {
            userId: session.user.id,
            technologyId: test.technologyId,
            level: test.level,
          },
        },
        update: {
          unlockedAt: new Date(),
        },
        create: {
          userId: session.user.id,
          technologyId: test.technologyId,
          level: test.level,
          unlockedAt: new Date(),
        },
      })
    }

    // Return results with correct answers for display
    return NextResponse.json({
      passed,
      score: Math.round(score * 100) / 100,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      results: answerResults.map((result) => ({
        questionIndex: result.questionIndex,
        isCorrect: result.isCorrect,
        correctAnswers: result.correctAnswers,
      })),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Submit test error:", error)
    return NextResponse.json(
      { error: "Error submitting test" },
      { status: 500 }
    )
  }
}
