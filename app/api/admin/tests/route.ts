import { NextRequest, NextResponse } from "next/server"
import { checkAdminAuth } from "@/lib/admin-auth"
import { prisma } from "@/lib/prisma"

// GET: Liste des tests avec filtres par technologie
export async function GET(request: NextRequest) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    const searchParams = request.nextUrl.searchParams
    const technologyId = searchParams.get("technologyId")
    const level = searchParams.get("level")

    const where: any = {}
    if (technologyId) {
      where.technologyId = technologyId
    }
    if (level) {
      where.level = level
    }

    const tests = await prisma.test.findMany({
      where,
      include: {
        technology: {
          select: {
            id: true,
            name: true,
            category: true,
          },
        },
        _count: {
          select: {
            attempts: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Calculer les statistiques pour chaque test
    const testsWithStats = await Promise.all(
      tests.map(async (test) => {
        const attempts = await prisma.testAttempt.findMany({
          where: { testId: test.id },
          select: {
            passed: true,
            score: true,
          },
        })

        const passedCount = attempts.filter((a) => a.passed).length
        const averageScore =
          attempts.length > 0
            ? attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length
            : 0

        return {
          id: test.id,
          technology: test.technology,
          level: test.level,
          questionCount: Array.isArray(test.questions)
            ? (test.questions as any[]).length
            : 0,
          attemptCount: test._count.attempts,
          passedCount,
          failedCount: attempts.length - passedCount,
          averageScore: Math.round(averageScore * 100) / 100,
          successRate:
            attempts.length > 0
              ? Math.round((passedCount / attempts.length) * 100)
              : 0,
          createdAt: test.createdAt,
        }
      })
    )

    return NextResponse.json({
      tests: testsWithStats,
    })
  } catch (error) {
    console.error("Error fetching tests:", error)
    return NextResponse.json(
      { error: "Error fetching tests" },
      { status: 500 }
    )
  }
}
