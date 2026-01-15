"use client"

import * as React from "react"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface Answer {
  content: string
}

interface Question {
  title: string
  answers: Answer[]
}

interface Test {
  id: string
  technologyName: string
  level: string
  questions: Question[]
}

interface TestModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  test: Test | null
  onTestComplete: (passed: boolean, score: number) => void
}

const LEVEL_NAMES: Record<string, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

export function TestModal({ open, onOpenChange, test, onTestComplete }: TestModalProps) {
  const [answers, setAnswers] = React.useState<Record<number, number[]>>({})
  const [currentQuestion, setCurrentQuestion] = React.useState(0)
  const [tabSwitches, setTabSwitches] = React.useState(0)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [testStarted, setTestStarted] = React.useState(false)
  const [warningShown, setWarningShown] = React.useState(false)

  // Reset state when test changes
  React.useEffect(() => {
    if (test && open) {
      setAnswers({})
      setCurrentQuestion(0)
      setTabSwitches(0)
      setIsSubmitting(false)
      setTestStarted(false)
      setWarningShown(false)
    }
  }, [test, open])

  // Tab switch detection
  React.useEffect(() => {
    if (!open || !testStarted) return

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
  }, [open, testStarted, warningShown])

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
      onTestComplete(data.passed, data.score)
      onOpenChange(false)
    } catch (error) {
      console.error("Error submitting test:", error)
      alert("Error submitting test. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!test) return null

  const allQuestionsAnswered = test.questions.every(
    (_, index) => answers[index] && answers[index].length > 0
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader onClose={() => onOpenChange(false)}>
        <DialogTitle>
          {test.technologyName} - Level {test.level} ({LEVEL_NAMES[test.level]})
        </DialogTitle>
      </DialogHeader>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {!testStarted ? (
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
        ) : (
          <div className="space-y-6">
            {/* Progress indicator */}
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>
                Question {currentQuestion + 1} of {test.questions.length}
              </span>
              {tabSwitches > 0 && (
                <span className="text-yellow-600 dark:text-yellow-400">
                  Tab switches: {tabSwitches}
                </span>
              )}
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
                        "w-full text-left p-4 rounded-lg border-2 transition-all",
                        isSelected
                          ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                            isSelected
                              ? "border-green-500 bg-green-500"
                              : "border-gray-300 dark:border-gray-600"
                          )}
                        >
                          {isSelected && (
                            <CheckCircle2 className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <span className="text-gray-900 dark:text-white">{answer.content}</span>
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
      </DialogContent>
    </Dialog>
  )
}
