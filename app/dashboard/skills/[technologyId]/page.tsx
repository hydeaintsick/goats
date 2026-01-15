"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Award, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { TestModal } from "@/components/dashboard/test-modal"

const LEVEL_NAMES: Record<string, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

const LEVEL_DESCRIPTIONS: Record<string, string> = {
  I: "Basic understanding and fundamental concepts",
  II: "Practical experience with common scenarios",
  III: "Advanced knowledge and complex problem-solving",
  IV: "Deep expertise and architectural decisions",
  V: "Mastery level with innovative solutions",
}

export default function TechnologyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const technologyId = params?.technologyId as string | undefined

  React.useEffect(() => {
    if (!technologyId) {
      console.error("technologyId is missing from params:", params)
    }
  }, [technologyId, params])

  const [technology, setTechnology] = React.useState<{
    id: string
    name: string
    category: string
  } | null>(null)
  const [currentLevel, setCurrentLevel] = React.useState<{
    level: string
    unlockedAt: string
  } | null>(null)
  const [nextLevel, setNextLevel] = React.useState<string | null>(null)
  const [canTest, setCanTest] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [testModalOpen, setTestModalOpen] = React.useState(false)
  const [currentTest, setCurrentTest] = React.useState<any>(null)
  const [isGeneratingTest, setIsGeneratingTest] = React.useState(false)

  React.useEffect(() => {
    loadTechnologyDetails()
  }, [technologyId])

  const loadTechnologyDetails = async () => {
    if (!technologyId) {
      console.error("No technologyId in params")
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      console.log("Loading technology details for ID:", technologyId)
      const response = await fetch(`/api/skills/technologies/${technologyId}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error("API error:", errorData)
        throw new Error(errorData.error || "Failed to load technology")
      }

      const data = await response.json()
      console.log("Technology data received:", data)
      setTechnology(data.technology)
      setCurrentLevel(data.currentLevel)
      setNextLevel(data.nextLevel)
      setCanTest(data.canTest)
    } catch (error) {
      console.error("Error loading technology details:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartTest = async () => {
    if (!nextLevel || !technology) return

    setIsGeneratingTest(true)
    try {
      const response = await fetch("/api/skills/test/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          technologyId: technology.id,
          level: nextLevel,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to generate test")
      }

      const data = await response.json()
      setCurrentTest(data.test)
      setTestModalOpen(true)
    } catch (error: any) {
      alert(error.message || "Error generating test")
    } finally {
      setIsGeneratingTest(false)
    }
  }

  const handleTestComplete = async (passed: boolean, score: number) => {
    setTestModalOpen(false)
    setCurrentTest(null)

    // Reload technology details to show updated level
    await loadTechnologyDetails()

    // Show result
    if (passed) {
      alert(`Congratulations! You passed with ${score.toFixed(1)}%`)
    } else {
      alert(
        `Test failed. You scored ${score.toFixed(1)}%. You need at least 80% to pass.`
      )
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.push("/dashboard/skills")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      </div>
    )
  }

  if (!technologyId) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.push("/dashboard/skills")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <Card className="p-6">
          <p className="text-gray-500 dark:text-gray-400">
            Invalid technology ID
          </p>
        </Card>
      </div>
    )
  }

  if (!isLoading && !technology) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.push("/dashboard/skills")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
        <Card className="p-6">
          <p className="text-gray-500 dark:text-gray-400">
            Technology not found (ID: {technologyId})
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Make sure the database has been seeded with technologies.
          </p>
        </Card>
      </div>
    )
  }

  // TypeScript guard: ensure technology is not null
  if (!technology) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.push("/dashboard/skills")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Technology Info */}
      <Card className="p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {technology.name}
            </h1>
            <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
              {technology.category}
            </span>
          </div>
        </div>

        {/* Current Level */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Your Current Level
          </h2>
          {currentLevel ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
                <div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    Level {currentLevel.level} - {LEVEL_NAMES[currentLevel.level]}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Unlocked: {new Date(currentLevel.unlockedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-gray-500 dark:text-gray-400">
              You haven't unlocked any level yet for this technology.
            </div>
          )}
        </div>

        {/* Next Level Info */}
        {nextLevel && (
          <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-2">
              Next Level: {LEVEL_NAMES[nextLevel]}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {LEVEL_DESCRIPTIONS[nextLevel]}
            </p>
          </div>
        )}

        {/* Test Button */}
        {canTest ? (
          <Button
            onClick={handleStartTest}
            disabled={isGeneratingTest}
            size="lg"
            className="w-full"
          >
            {isGeneratingTest ? (
              "Generating test..."
            ) : (
              <>
                <Award className="w-5 h-5 mr-2" />
                Take Level {nextLevel} Test
              </>
            )}
          </Button>
        ) : (
          <Card className="p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-semibold text-green-900 dark:text-green-100">
                  Maximum Level Reached!
                </p>
                <p className="text-sm text-green-800 dark:text-green-200">
                  You have reached the GOAT level for this technology.
                </p>
              </div>
            </div>
          </Card>
        )}
      </Card>

      {/* Test Modal */}
      <TestModal
        open={testModalOpen}
        onOpenChange={setTestModalOpen}
        test={currentTest}
        onTestComplete={handleTestComplete}
      />
    </div>
  )
}
