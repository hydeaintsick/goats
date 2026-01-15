"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

interface PasswordStrengthProps {
  password: string
  className?: string
}

export function PasswordStrength({ password, className }: PasswordStrengthProps) {
  const [strength, setStrength] = useState<{
    score: number
    label: string
    color: string
  }>({ score: 0, label: "", color: "" })

  useEffect(() => {
    if (!password) {
      setStrength({ score: 0, label: "", color: "" })
      return
    }

    let score = 0
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    }

    score = Object.values(checks).filter(Boolean).length

    let label = ""
    let color = ""

    if (score <= 2) {
      label = "Weak"
      color = "bg-red-500"
    } else if (score <= 4) {
      label = "Medium"
      color = "bg-yellow-500"
    } else {
      label = "Strong"
      color = "bg-green-500"
    }

    setStrength({ score, label, color })
  }, [password])

  if (!password) return null

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-600 dark:text-gray-400">Password Strength</span>
        <span className={cn(
          "font-medium",
          strength.score <= 2 && "text-red-600 dark:text-red-400",
          strength.score <= 4 && strength.score > 2 && "text-yellow-600 dark:text-yellow-400",
          strength.score > 4 && "text-green-600 dark:text-green-400"
        )}>
          {strength.label}
        </span>
      </div>
      <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-300",
            strength.color
          )}
          style={{ width: `${(strength.score / 5) * 100}%` }}
        />
      </div>
    </div>
  )
}
