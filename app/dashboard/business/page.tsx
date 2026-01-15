"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { DollarSign } from "lucide-react"

export default function BusinessPage() {
  const [dailyRate, setDailyRate] = useState<string>("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(true)

  useEffect(() => {
    const loadBusinessData = async () => {
      try {
        const response = await fetch("/api/dashboard/business")
        if (response.ok) {
          const data = await response.json()
          if (data.dailyRate) {
            setDailyRate(data.dailyRate.toString())
          }
        }
      } catch (error) {
        console.error("Error loading business data:", error)
      } finally {
        setIsLoadingData(false)
      }
    }

    loadBusinessData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    const rate = parseFloat(dailyRate)
    if (isNaN(rate) || rate < 0) {
      setError("Daily rate must be a positive number")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/dashboard/business", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyRate: rate }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Error updating daily rate")
      }

      setSuccess("Daily rate updated successfully")
    } catch (error: any) {
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoadingData) {
    return <div className="text-gray-900 dark:text-white">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Business</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Set your Daily Rate (excluding tax)
        </p>
      </div>

      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-600 dark:text-green-400">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <CardTitle>Daily Rate (excl. tax)</CardTitle>
          </div>
          <CardDescription>
            Enter your daily rate excluding tax in euros
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dailyRate">Daily Rate (excl. tax) (€)</Label>
              <div className="relative">
                <Input
                  id="dailyRate"
                  type="number"
                  min="0"
                  step="0.01"
                  value={dailyRate}
                  onChange={(e) => setDailyRate(e.target.value)}
                  placeholder="500"
                  required
                  disabled={isLoading}
                  className="pl-8"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
                  €
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                This rate will be visible to companies looking for freelancers
              </p>
            </div>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Daily Rate"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
