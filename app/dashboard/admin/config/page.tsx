"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SkillLevel } from "@prisma/client"
import { Save, CheckCircle2, AlertCircle } from "lucide-react"

const LEVEL_NAMES: Record<SkillLevel, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

interface QuestionsPerLevel {
  I: number
  II: number
  III: number
  IV: number
  V: number
}

export default function AdminConfigPage() {
  const [config, setConfig] = useState<QuestionsPerLevel>({
    I: 10,
    II: 10,
    III: 10,
    IV: 10,
    V: 10,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      const response = await fetch("/api/admin/config")
      if (!response.ok) throw new Error("Failed to fetch")
      const data = await response.json()
      setConfig(data.questionsPerLevel)
    } catch (error) {
      console.error("Error fetching config:", error)
      setMessage({
        type: "error",
        text: "Erreur lors du chargement de la configuration",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch("/api/admin/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionsPerLevel: config }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to save")
      }

      setMessage({
        type: "success",
        text: "Configuration sauvegardée avec succès",
      })
    } catch (error) {
      console.error("Error saving config:", error)
      setMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Erreur lors de la sauvegarde",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (level: SkillLevel, value: string) => {
    const numValue = parseInt(value, 10)
    if (isNaN(numValue) || numValue < 1 || numValue > 100) {
      return
    }
    setConfig((prev) => ({ ...prev, [level]: numValue }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Chargement de la configuration...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Configuration Générale
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Configurez les constantes de l'application, notamment le nombre de
          questions attendues pour chaque niveau de compétence.
        </p>
      </div>

      {message && (
        <Card
          className={`p-4 ${
            message.type === "success"
              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            )}
            <p
              className={
                message.type === "success"
                  ? "text-green-800 dark:text-green-200"
                  : "text-red-800 dark:text-red-200"
              }
            >
              {message.text}
            </p>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Nombre de questions par niveau
        </h2>

        <div className="space-y-6">
          {(Object.keys(LEVEL_NAMES) as SkillLevel[]).map((level) => (
            <div
              key={level}
              className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
            >
              <div className="flex-1">
                <Label
                  htmlFor={`level-${level}`}
                  className="text-base font-medium text-gray-900 dark:text-white"
                >
                  Niveau {level} - {LEVEL_NAMES[level]}
                </Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Nombre de questions générées pour les tests de ce niveau
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id={`level-${level}`}
                  type="number"
                  min="1"
                  max="100"
                  value={config[level]}
                  onChange={(e) => handleChange(level, e.target.value)}
                  className="w-24 text-center"
                />
                <span className="text-gray-600 dark:text-gray-400">
                  questions
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Sauvegarde...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Sauvegarder
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  )
}
