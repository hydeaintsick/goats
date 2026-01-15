"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { useRouter } from "next/navigation"
import { Eye, TrendingUp } from "lucide-react"

interface Test {
  id: string
  technology: {
    id: string
    name: string
    category: string
  }
  level: string
  questionCount: number
  attemptCount: number
  passedCount: number
  failedCount: number
  averageScore: number
  successRate: number
  createdAt: string
}

export function TestList() {
  const [tests, setTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [technologyFilter, setTechnologyFilter] = useState<string>("all")
  const [technologies, setTechnologies] = useState<
    Array<{ id: string; name: string }>
  >([])
  const router = useRouter()

  useEffect(() => {
    fetchTechnologies()
  }, [])

  useEffect(() => {
    fetchTests()
  }, [technologyFilter])

  const fetchTechnologies = async () => {
    try {
      const response = await fetch("/api/skills/technologies")
      if (response.ok) {
        const data = await response.json()
        setTechnologies(data.technologies)
      }
    } catch (error) {
      console.error("Error fetching technologies:", error)
    }
  }

  const fetchTests = async () => {
    try {
      const params = new URLSearchParams()
      if (technologyFilter !== "all") {
        params.append("technologyId", technologyFilter)
      }

      const response = await fetch(`/api/admin/tests?${params}`)
      if (!response.ok) throw new Error("Failed to fetch")
      const data = await response.json()
      setTests(data.tests)
    } catch (error) {
      console.error("Error fetching tests:", error)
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
    return <div className="text-center py-8">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Tests Disponibles
        </h1>
      </div>

      <Card className="p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Filtrer par technologie
          </label>
          <Select
            value={technologyFilter}
            onChange={(e) => setTechnologyFilter(e.target.value)}
            className="w-64"
          >
            <option value="all">Toutes les technologies</option>
            {technologies.map((tech) => (
              <option key={tech.id} value={tech.id}>
                {tech.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-4">
          {tests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucun test trouvé
            </div>
          ) : (
            tests.map((test) => (
              <div
                key={test.id}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                        {test.technology.name}
                      </h3>
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
                        Niveau {test.level} - {getLevelLabel(test.level)}
                      </span>
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
                        {test.technology.category}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {test.questionCount} questions • Créé le{" "}
                      {new Date(test.createdAt).toLocaleDateString("fr-FR")}
                    </div>
                    <div className="flex gap-6 text-sm">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">
                          Tentatives:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {test.attemptCount}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">
                          Réussis:
                        </span>{" "}
                        <span className="font-semibold text-green-600 dark:text-green-400">
                          {test.passedCount}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">
                          Échoués:
                        </span>{" "}
                        <span className="font-semibold text-red-600 dark:text-red-400">
                          {test.failedCount}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">
                          Taux de réussite:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {test.successRate}%
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">
                          Score moyen:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {test.averageScore}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => router.push(`/dashboard/admin/tests/${test.id}`)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Voir détails
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
