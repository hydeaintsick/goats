"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { StatsChart } from "@/components/admin/stats-chart"
import { Users, FileText, Award, TrendingUp } from "lucide-react"

interface StatsData {
  overview: {
    totalUsers: number
    totalTests: number
    totalTestAttempts: number
    totalTechnologies: number
    registrationsLast30Days: number
    successRate: number
    passedTests: number
    failedTests: number
  }
  charts: {
    registrations: Array<{ date: string; count: number }>
    attempts: Array<{ date: string; count: number }>
    categoryDistribution: Array<{ category: string; count: number }>
    topTechnologies: Array<{ name: string; count: number }>
  }
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats")
      if (!response.ok) throw new Error("Failed to fetch")
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error("Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Chargement des statistiques...
          </p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-8 text-red-600">
        Erreur lors du chargement des statistiques
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Dashboard Administrateur
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Vue d'ensemble de la plateforme GOATS
        </p>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Utilisateurs totaux
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.overview.totalUsers}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                +{stats.overview.registrationsLast30Days} ce mois
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Tests disponibles
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.overview.totalTests}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.overview.totalTechnologies} technologies
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <FileText className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Tentatives de tests
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.overview.totalTestAttempts}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.overview.passedTests} réussis, {stats.overview.failedTests}{" "}
                échoués
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Award className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Taux de réussite
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.overview.successRate}%
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Moyenne globale
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
              <TrendingUp className="w-8 h-8 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StatsChart
          title="Inscriptions (30 derniers jours)"
          data={stats.charts.registrations}
          type="line"
        />
        <StatsChart
          title="Tentatives de tests (30 derniers jours)"
          data={stats.charts.attempts}
          type="line"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StatsChart
          title="Répartition par catégorie"
          data={stats.charts.categoryDistribution}
          type="pie"
          dataKey="count"
          xAxisKey="category"
        />
        <StatsChart
          title="Top 10 Technologies (nombre de tests)"
          data={stats.charts.topTechnologies}
          type="bar"
          dataKey="count"
          xAxisKey="name"
        />
      </div>
    </div>
  )
}
