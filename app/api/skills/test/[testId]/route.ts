import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: { testId: string } | Promise<{ testId: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Handle both sync and async params (Next.js 16.1.2 vs newer versions)
    const resolvedParams = params instanceof Promise ? await params : params
    const testId = resolvedParams.testId

    if (!testId) {
      return NextResponse.json(
        { error: "Test ID is required" },
        { status: 400 }
      )
    }

    const test = await prisma.test.findUnique({
      where: { id: testId },
      include: {
        technology: true,
        attempts: {
          where: { userId: session.user.id },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    })

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 })
    }

    // Check if user has attempted this test
    const userAttempt = test.attempts[0]

    // Return test with correct answers if user has attempted it
    const questions = test.questions as any[]

    return NextResponse.json({
      test: {
        id: test.id,
        technologyId: test.technologyId,
        technologyName: test.technology.name,
        level: test.level,
        questions: questions.map((q) => ({
          title: q.title,
          answers: q.answers.map((a: any) => ({
            content: a.content,
            isGood: a.isGood,
          })),
        })),
      },
      attempt: userAttempt
        ? {
            score: userAttempt.score,
            passed: userAttempt.passed,
            answers: userAttempt.answers,
            completedAt: userAttempt.completedAt,
          }
        : null,
    })
  } catch (error) {
    console.error("Get test error:", error)
    return NextResponse.json(
      { error: "Error retrieving test" },
      { status: 500 }
    )
  }
}
