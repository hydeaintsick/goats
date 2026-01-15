"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { CodeBlock } from "@/components/dashboard/code-block"

const LEVEL_NAMES: Record<string, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

interface Answer {
  content: string
}

interface Question {
  title: string
  answers: Answer[]
}

interface Test {
  id: string
  technologyId: string
  technologyName: string
  level: string
  questions: Question[]
}

export default function TestPage() {
  const params = useParams()
  const router = useRouter()
  const testId = params?.testId as string | undefined

  const [test, setTest] = React.useState<Test | null>(null)
  const [answers, setAnswers] = React.useState<Record<number, number[]>>({})
  const [currentQuestion, setCurrentQuestion] = React.useState(0)
  const [tabSwitches, setTabSwitches] = React.useState(0)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [testStarted, setTestStarted] = React.useState(false)
  const [warningShown, setWarningShown] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    if (testId) {
      loadTest()
    }
  }, [testId])

  const loadTest = async () => {
    if (!testId) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/skills/test/${testId}`)
      if (!response.ok) {
        throw new Error("Failed to load test")
      }
      const data = await response.json()
      setTest(data.test)
    } catch (error) {
      console.error("Error loading test:", error)
      alert("Error loading test. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Tab switch detection
  React.useEffect(() => {
    if (!testStarted) return

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1)
        if (!warningShown) {
          setWarningShown(true)
          alert("Warning: Tab switching is detected. Multiple switches may invalidate your test.")
        }
      }
    }

    const handleBlur = () => {
      setTabSwitches((prev) => prev + 1)
      if (!warningShown) {
        setWarningShown(true)
        alert("Warning: Tab switching is detected. Multiple switches may invalidate your test.")
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("blur", handleBlur)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("blur", handleBlur)
    }
  }, [testStarted, warningShown])

  const handleAnswerToggle = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => {
      const currentAnswers = prev[questionIndex] || []
      const isSelected = currentAnswers.includes(optionIndex)

      if (isSelected) {
        return {
          ...prev,
          [questionIndex]: currentAnswers.filter((idx) => idx !== optionIndex),
        }
      } else {
        return {
          ...prev,
          [questionIndex]: [...currentAnswers, optionIndex],
        }
      }
    })
  }

  const handleStartTest = () => {
    setTestStarted(true)
  }

  const handleSubmit = async () => {
    if (!test) return

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/skills/test/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          testId: test.id,
          answers: Object.keys(answers).map((key) => ({
            questionIndex: parseInt(key),
            selectedAnswers: answers[parseInt(key)] || [],
          })),
          tabSwitches,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit test")
      }

      const data = await response.json()
      
      // Redirect back to technology page with result
      router.push(`/dashboard/skills/${test.technologyId}?testResult=${data.passed ? 'passed' : 'failed'}&score=${data.score}`)
    } catch (error) {
      console.error("Error submitting test:", error)
      alert("Error submitting test. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500 dark:text-gray-400">Loading test...</div>
        </div>
      </div>
    )
  }

  if (!test) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => router.push("/dashboard/skills")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Card className="p-6 mt-4">
          <p className="text-gray-500 dark:text-gray-400">Test not found</p>
        </Card>
      </div>
    )
  }

  const allQuestionsAnswered = test.questions.every(
    (_, index) => answers[index] && answers[index].length > 0
  )

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push("/dashboard/skills")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {test.technologyName} - Level {test.level} ({LEVEL_NAMES[test.level]})
            </h1>
          </div>
        </div>
        {tabSwitches > 0 && (
          <span className="text-yellow-600 dark:text-yellow-400 text-sm">
            Tab switches: {tabSwitches}
          </span>
        )}
      </div>

      {!testStarted ? (
        <Card className="p-6">
          <div className="space-y-4">
            <Card className="p-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                    Test Instructions
                  </h4>
                  <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1 list-disc list-inside">
                    <li>This test contains {test.questions.length} questions</li>
                    <li>Some questions may have multiple correct answers</li>
                    <li>You need at least 80% to pass</li>
                    <li>Tab switching is monitored and may invalidate your test</li>
                    <li>All questions must be answered before submission</li>
                  </ul>
                </div>
              </div>
            </Card>
            <div className="flex justify-end">
              <Button onClick={handleStartTest} size="lg">
                Start Test
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Progress indicator */}
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>
              Question {currentQuestion + 1} of {test.questions.length}
            </span>
          </div>

          {/* Current question */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {test.questions[currentQuestion].title}
            </h3>
            <div className="space-y-3">
              {test.questions[currentQuestion].answers.map((answer, answerIndex) => {
                const isSelected = answers[currentQuestion]?.includes(answerIndex) || false
                return (
                  <button
                    key={answerIndex}
                    onClick={() => handleAnswerToggle(currentQuestion, answerIndex)}
                    className={cn(
                      "w-full text-left p-4 rounded-lg border-2 transition-all overflow-hidden",
                      isSelected
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                    )}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0",
                          isSelected
                            ? "border-green-500 bg-green-500"
                            : "border-gray-300 dark:border-gray-600"
                        )}
                      >
                        {isSelected && (
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 overflow-hidden">
                        <CodeBlock content={answer.content} technologyName={test.technologyName} />
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
            >
              Previous
            </Button>
            {currentQuestion < test.questions.length - 1 ? (
              <Button
                onClick={() =>
                  setCurrentQuestion(Math.min(test.questions.length - 1, currentQuestion + 1))
                }
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!allQuestionsAnswered || isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit Test"}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
