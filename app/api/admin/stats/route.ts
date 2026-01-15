import { NextRequest, NextResponse } from "next/server"
import { checkAdminAuth } from "@/lib/admin-auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  // Vérifier les permissions admin
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    // Récupérer les statistiques de base
    const totalUsers = await prisma.user.count()
    const totalTests = await prisma.test.count()
    const totalTestAttempts = await prisma.testAttempt.count()
    const totalTechnologies = await prisma.technology.count()

    // Statistiques des inscriptions par période (30 derniers jours)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const registrationsLast30Days = await prisma.user.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    })

    // Inscriptions par jour pour les 30 derniers jours (pour le graphique)
    const registrationsByDay = await prisma.user.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    })

    // Grouper par jour
    const registrationsMap = new Map<string, number>()
    registrationsByDay.forEach((user) => {
      const date = new Date(user.createdAt).toISOString().split("T")[0]
      registrationsMap.set(date, (registrationsMap.get(date) || 0) + 1)
    })

    // Créer un tableau pour les 30 derniers jours
    const registrationsChartData = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      registrationsChartData.push({
        date: dateStr,
        count: registrationsMap.get(dateStr) || 0,
      })
    }

    // Statistiques des tests
    const passedTests = await prisma.testAttempt.count({
      where: {
        passed: true,
      },
    })

    const failedTests = await prisma.testAttempt.count({
      where: {
        passed: false,
      },
    })

    const successRate =
      totalTestAttempts > 0
        ? Math.round((passedTests / totalTestAttempts) * 100)
        : 0

    // Répartition des utilisateurs par catégorie de technologie
    const userSkillsByCategory = await prisma.userSkill.findMany({
      include: {
        technology: {
          select: {
            category: true,
          },
        },
      },
    })

    const categoryCounts = {
      Software: 0,
      Data: 0,
      Security: 0,
      Ops: 0,
    }

    userSkillsByCategory.forEach((skill) => {
      const category = skill.technology.category
      if (category in categoryCounts) {
        categoryCounts[category as keyof typeof categoryCounts]++
      }
    })

    // Tests par technologie (top 10)
    const testsByTechnology = await prisma.test.groupBy({
      by: ["technologyId"],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: "desc",
        },
      },
      take: 10,
    })

    const technologiesWithTestCounts = await Promise.all(
      testsByTechnology.map(async (item) => {
        const technology = await prisma.technology.findUnique({
          where: { id: item.technologyId },
          select: { name: true },
        })
        return {
          name: technology?.name || "Unknown",
          count: item._count.id,
        }
      })
    )

    // Tentatives de tests par jour (30 derniers jours)
    const attemptsByDay = await prisma.testAttempt.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    })

    const attemptsMap = new Map<string, number>()
    attemptsByDay.forEach((attempt) => {
      const date = new Date(attempt.createdAt).toISOString().split("T")[0]
      attemptsMap.set(date, (attemptsMap.get(date) || 0) + 1)
    })

    const attemptsChartData = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      attemptsChartData.push({
        date: dateStr,
        count: attemptsMap.get(dateStr) || 0,
      })
    }

    return NextResponse.json({
      overview: {
        totalUsers,
        totalTests,
        totalTestAttempts,
        totalTechnologies,
        registrationsLast30Days,
        successRate,
        passedTests,
        failedTests,
      },
      charts: {
        registrations: registrationsChartData,
        attempts: attemptsChartData,
        categoryDistribution: Object.entries(categoryCounts).map(
          ([category, count]) => ({
            category,
            count,
          })
        ),
        topTechnologies: technologiesWithTestCounts,
      },
    })
  } catch (error) {
    console.error("Error fetching admin stats:", error)
    return NextResponse.json(
      { error: "Error fetching statistics" },
      { status: 500 }
    )
  }
}
