"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface RegistrationStepperProps {
  currentStep: number
  className?: string
}

export function RegistrationStepper({ currentStep, className }: RegistrationStepperProps) {
  const steps = [
    { number: 1, label: "Personal Info" },
    { number: 2, label: "Profile Photo" },
  ]

  return (
    <div className={cn("w-full max-w-md mx-auto mb-8", className)}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = step.number < currentStep
          const isCurrent = step.number === currentStep
          const isUpcoming = step.number > currentStep

          return (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                {/* Step Circle */}
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300",
                    isCompleted &&
                      "bg-green-500 text-white shadow-lg scale-110",
                    isCurrent &&
                      "bg-green-500 text-white ring-4 ring-green-200 dark:ring-green-900 shadow-lg scale-110",
                    isUpcoming &&
                      "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.number
                  )}
                </div>
                {/* Step Label */}
                <span
                  className={cn(
                    "mt-2 text-xs font-medium transition-colors",
                    (isCompleted || isCurrent) &&
                      "text-green-600 dark:text-green-400",
                    isUpcoming &&
                      "text-gray-500 dark:text-gray-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-2 transition-all duration-300",
                    step.number < currentStep
                      ? "bg-green-500"
                      : "bg-gray-200 dark:bg-gray-700"
                  )}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
