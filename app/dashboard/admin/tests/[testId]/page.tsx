"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react"

interface TestDetails {
  test: {
    id: string
    technology: {
      id: string
      name: string
      category: string
    }
    level: string
    questions: any[]
    correctAnswers: any[]
    questionCount: number
    createdAt: string
  }
  statistics: {
    totalAttempts: number
    passedCount: number
    failedCount: number
    successRate: number
    averageScore: number
    averageTabSwitches: number
    scoreDistribution: {
      "0-20": number
      "20-40": number
      "40-60": number
      "60-80": number
      "80-100": number
    }
  }
  recentAttempts: Array<{
    id: string
    user: {
      id: string
      email: string
      name: string
    }
    score: number
    passed: boolean
    tabSwitches: number
    completedAt: string | null
    createdAt: string
  }>
}

export default function TestDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [testDetails, setTestDetails] = useState<TestDetails | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.testId) {
      fetchTestDetails(params.testId as string)
    }
  }, [params.testId])

  const fetchTestDetails = async (testId: string) => {
    try {
      const response = await fetch(`/api/admin/tests/${testId}`)
      if (!response.ok) throw new Error("Failed to fetch")
      const data = await response.json()
      setTestDetails(data)
    } catch (error) {
      console.error("Error fetching test details:", error)
    } finally {
      setLoading(false)
    }
  }

  const getLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      I: "Rookie",
      II: "Apprentice",
      III: "Specialist",
      IV: "Expert",
      V: "GOAT",
    }
    return labels[level] || level
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!testDetails) {
    return (
      <div className="text-center py-8 text-red-600">
        Erreur lors du chargement des détails du test
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Détails du test
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {testDetails.test.technology.name} - Niveau {testDetails.test.level}
          </p>
        </div>
      </div>

      {/* Informations du test */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          Informations
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Technologie
            </p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {testDetails.test.technology.name}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Niveau</p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {getLevelLabel(testDetails.test.level)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Questions
            </p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {testDetails.test.questionCount}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Créé le
            </p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {new Date(testDetails.test.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>
        </div>
      </Card>

      {/* Statistiques */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          Statistiques
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Total tentatives
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {testDetails.statistics.totalAttempts}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Taux de réussite
            </p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {testDetails.statistics.successRate}%
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Score moyen
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {testDetails.statistics.averageScore}%
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Changements d'onglet (moy.)
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {Math.round(testDetails.statistics.averageTabSwitches * 100) / 100}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Distribution des scores
          </h3>
          <div className="space-y-2">
            {Object.entries(testDetails.statistics.scoreDistribution).map(
              ([range, count]) => (
                <div key={range} className="flex items-center gap-4">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-400">
                    {range}%
                  </div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 relative">
                    <div
                      className="bg-green-600 h-6 rounded-full flex items-center justify-end pr-2"
                      style={{
                        width: `${
                          testDetails.statistics.totalAttempts > 0
                            ? (count / testDetails.statistics.totalAttempts) *
                              100
                            : 0
                        }%`,
                      }}
                    >
                      {count > 0 && (
                        <span className="text-xs text-white font-medium">
                          {count}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </Card>

      {/* Dernières tentatives */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          Dernières tentatives
        </h2>
        <div className="space-y-3">
          {testDetails.recentAttempts.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
              Aucune tentative pour le moment
            </p>
          ) : (
            testDetails.recentAttempts.map((attempt) => (
              <div
                key={attempt.id}
                className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <div className="flex items-center gap-4">
                  {attempt.passed ? (
                    <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                  )}
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {attempt.user.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {attempt.user.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Score
                    </p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {attempt.score}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Changements d'onglet
                    </p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {attempt.tabSwitches}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Date
                    </p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {attempt.completedAt
                        ? new Date(attempt.completedAt).toLocaleDateString("fr-FR")
                        : "En cours"}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
