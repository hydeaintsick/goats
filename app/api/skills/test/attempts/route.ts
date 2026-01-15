import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const attempts = await prisma.testAttempt.findMany({
      where: { userId: session.user.id },
      include: {
        test: {
          include: {
            technology: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({
      attempts: attempts.map((attempt) => ({
        id: attempt.id,
        testId: attempt.testId,
        technologyName: attempt.test.technology.name,
        level: attempt.test.level,
        score: attempt.score,
        passed: attempt.passed,
        tabSwitches: attempt.tabSwitches,
        startedAt: attempt.startedAt.toISOString(),
        completedAt: attempt.completedAt?.toISOString() || null,
        createdAt: attempt.createdAt.toISOString(),
      })),
    })
  } catch (error) {
    console.error("Get test attempts error:", error)
    return NextResponse.json(
      { error: "Error retrieving test attempts" },
      { status: 500 }
    )
  }
}
