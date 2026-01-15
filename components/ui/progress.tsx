import * as React from "react"
import { cn } from "@/lib/utils"

interface ProgressProps {
  value: number // 0-100
  className?: string
  showLabel?: boolean
  label?: string
}

export function Progress({ value, className, showLabel = false, label }: ProgressProps) {
  const percentage = Math.min(Math.max(value, 0), 100)

  return (
    <div className={cn("w-full", className)}>
      {showLabel && label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {percentage}%
          </span>
        </div>
      )}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 transition-all duration-500 ease-out rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
