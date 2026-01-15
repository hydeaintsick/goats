"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GraduationCap, Copy, Check, ExternalLink } from "lucide-react"
import { format } from "date-fns"

const LEVEL_NAMES: Record<string, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

const LEVEL_VALUES: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
}

const LEVEL_COLORS: Record<string, string> = {
  I: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  II: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  III: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  IV: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  V: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
}

interface UserSkill {
  id: string
  technologyName: string
  level: string
  category: string
  unlockedAt: string
}

export default function CertificatesPage() {
  const [certificates, setCertificates] = React.useState<UserSkill[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  React.useEffect(() => {
    loadCertificates()
  }, [])

  const loadCertificates = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/skills")
      if (response.ok) {
        const data = await response.json()
        const allSkills = data.allSkills || []
        
        // Group by technology and keep only the highest level certificate
        const certificatesByTech = new Map<string, UserSkill>()
        
        allSkills.forEach((skill: UserSkill) => {
          const existing = certificatesByTech.get(skill.technologyName)
          const currentLevel = LEVEL_VALUES[skill.level] || 0
          const existingLevel = existing ? LEVEL_VALUES[existing.level] || 0 : 0
          
          // Keep the highest level, or if same level, keep the most recent
          if (!existing || currentLevel > existingLevel || 
              (currentLevel === existingLevel && 
               new Date(skill.unlockedAt) > new Date(existing.unlockedAt))) {
            certificatesByTech.set(skill.technologyName, skill)
          }
        })
        
        // Convert map to array and sort by level (highest first)
        const uniqueCertificates = Array.from(certificatesByTech.values())
          .sort((a, b) => {
            const levelA = LEVEL_VALUES[a.level] || 0
            const levelB = LEVEL_VALUES[b.level] || 0
            return levelB - levelA
          })
        
        setCertificates(uniqueCertificates)
      }
    } catch (error) {
      console.error("Error loading certificates:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleShare = async (skillId: string) => {
    const url = `${window.location.origin}/api/certificates/${skillId}`
    
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(skillId)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement("textarea")
      textArea.value = url
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand("copy")
      document.body.removeChild(textArea)
      setCopiedId(skillId)
      setTimeout(() => setCopiedId(null), 2000)
    }
  }

  const handleViewCertificate = (skillId: string) => {
    const url = `/api/certificates/${skillId}`
    window.open(url, "_blank")
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Certificates</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            View and share your skill certificates
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Certificates</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          View and share your skill certificates
        </p>
      </div>

      {certificates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No certificates yet
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
              Complete skill tests to earn certificates
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((certificate) => (
            <Card key={certificate.id} className="hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">
                      {certificate.technologyName}
                    </CardTitle>
                    <CardDescription className="text-xs uppercase tracking-wide">
                      {certificate.category}
                    </CardDescription>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${LEVEL_COLORS[certificate.level] || LEVEL_COLORS.I}`}
                  >
                    {LEVEL_NAMES[certificate.level] || certificate.level}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <p className="font-medium">Validated on:</p>
                  <p className="text-gray-500 dark:text-gray-500">
                    {format(new Date(certificate.unlockedAt), "MMMM dd, yyyy")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleShare(certificate.id)}
                  >
                    {copiedId === certificate.id ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Share Link
                      </>
                    )}
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleViewCertificate(certificate.id)}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
