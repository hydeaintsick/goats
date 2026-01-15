import { NextRequest, NextResponse } from "next/server"
import { checkAdminAuth } from "@/lib/admin-auth"
import { prisma } from "@/lib/prisma"

// GET: Détails d'un test avec statistiques
export async function GET(
  request: NextRequest,
  { params }: { params: { testId: string } | Promise<{ testId: string }> }
) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  // Handle both sync and async params (Next.js 16.1.2 vs newer versions)
  const resolvedParams = params instanceof Promise ? await params : params

  try {
    const test = await prisma.test.findUnique({
      where: { id: resolvedParams.testId },
      include: {
        technology: {
          select: {
            id: true,
            name: true,
            category: true,
          },
        },
        attempts: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 10, // Dernières 10 tentatives
        },
      },
    })

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 })
    }

    // Calculer les statistiques détaillées
    const allAttempts = await prisma.testAttempt.findMany({
      where: { testId: resolvedParams.testId },
      select: {
        passed: true,
        score: true,
        createdAt: true,
        tabSwitches: true,
      },
    })

    const passedCount = allAttempts.filter((a) => a.passed).length
    const averageScore =
      allAttempts.length > 0
        ? allAttempts.reduce((sum, a) => sum + a.score, 0) / allAttempts.length
        : 0

    const averageTabSwitches =
      allAttempts.length > 0
        ? allAttempts.reduce((sum, a) => sum + a.tabSwitches, 0) /
          allAttempts.length
        : 0

    // Distribution des scores
    const scoreDistribution = {
      "0-20": allAttempts.filter((a) => a.score >= 0 && a.score < 20).length,
      "20-40": allAttempts.filter((a) => a.score >= 20 && a.score < 40)
        .length,
      "40-60": allAttempts.filter((a) => a.score >= 40 && a.score < 60)
        .length,
      "60-80": allAttempts.filter((a) => a.score >= 60 && a.score < 80)
        .length,
      "80-100": allAttempts.filter((a) => a.score >= 80 && a.score <= 100)
        .length,
    }

    return NextResponse.json({
      test: {
        id: test.id,
        technology: test.technology,
        level: test.level,
        questions: test.questions,
        correctAnswers: test.correctAnswers,
        questionCount: Array.isArray(test.questions)
          ? (test.questions as any[]).length
          : 0,
        createdAt: test.createdAt,
      },
      statistics: {
        totalAttempts: allAttempts.length,
        passedCount,
        failedCount: allAttempts.length - passedCount,
        successRate:
          allAttempts.length > 0
            ? Math.round((passedCount / allAttempts.length) * 100)
            : 0,
        averageScore: Math.round(averageScore * 100) / 100,
        averageTabSwitches: Math.round(averageTabSwitches * 100) / 100,
        scoreDistribution,
      },
      recentAttempts: test.attempts.map((attempt) => ({
        id: attempt.id,
        user: {
          id: attempt.user.id,
          email: attempt.user.email,
          name: `${attempt.user.firstName} ${attempt.user.lastName}`,
        },
        score: attempt.score,
        passed: attempt.passed,
        tabSwitches: attempt.tabSwitches,
        completedAt: attempt.completedAt,
        createdAt: attempt.createdAt,
      })),
    })
  } catch (error) {
    console.error("Error fetching test details:", error)
    return NextResponse.json(
      { error: "Error fetching test details" },
      { status: 500 }
    )
  }
}
