"use client"

import * as React from "react"
import Image from "next/image"
import { Progress } from "@/components/ui/progress"
import { Card } from "@/components/ui/card"
import { MapPin, Euro, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const LEVEL_NAMES: Record<string, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

const LEVEL_VALUES: Record<string, number> = {
  I: 20,
  II: 40,
  III: 60,
  IV: 80,
  V: 100,
}

interface MainSkill {
  id?: string
  technologyName: string
  level: string
  category: string
}

interface UserSkill {
  id?: string
  technologyName: string
  level: string
  category: string
  unlockedAt: string
}

interface SkillCardProps {
  firstName: string
  lastName: string
  location: string
  profilePhoto?: string | null
  dailyRate?: number | null
  mainSkills: MainSkill[]
  allSkills: UserSkill[]
  onEditMainSkills?: () => void
}

export function SkillCard({
  firstName,
  lastName,
  location,
  profilePhoto,
  dailyRate,
  mainSkills,
  allSkills,
  onEditMainSkills,
}: SkillCardProps) {
  const [isFlipped, setIsFlipped] = React.useState(false)

  const skillsByCategory = React.useMemo(() => {
    const categories: Record<string, UserSkill[]> = {
      Software: [],
      Data: [],
      Security: [],
      Ops: [],
    }

    allSkills.forEach((skill) => {
      if (categories[skill.category]) {
        categories[skill.category].push(skill)
      }
    })

    return categories
  }, [allSkills])

  return (
    <div className="perspective-1000 w-full max-w-2xl mx-auto">
      <div
        className={cn(
          "relative w-full h-[500px] transition-transform duration-700 transform-style-preserve-3d cursor-pointer",
          isFlipped && "rotate-y-180"
        )}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        {/* Recto - Front Card */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full backface-hidden rounded-2xl overflow-hidden",
            "bg-gradient-to-br from-white via-white to-gray-50",
            "dark:from-gray-800 dark:via-gray-800 dark:to-gray-900",
            "border border-gray-200 dark:border-gray-700",
            "shadow-2xl backdrop-blur-sm"
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-blue-500/10" />
          <div className="relative z-10 p-8 h-full flex flex-col">
            {/* Photo and Name */}
            <div className="flex items-center gap-6 mb-6">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-gray-700 shadow-lg">
                {profilePhoto ? (
                  <Image
                    src={profilePhoto}
                    alt={`${firstName} ${lastName}`}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white text-3xl font-bold">
                    {firstName.charAt(0)}
                    {lastName.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {firstName} {lastName}
                </h3>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mt-1">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{location}</span>
                </div>
              </div>
            </div>

            {/* Main Skills */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Main Skills
                </h4>
                {onEditMainSkills && allSkills.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onEditMainSkills()
                    }}
                    className="h-8 px-2"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    <span className="text-xs">Edit</span>
                  </Button>
                )}
              </div>
              {mainSkills.length > 0 ? (
                mainSkills.map((skill, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {skill.technologyName}
                      </span>
                      <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                        {LEVEL_NAMES[skill.level] || skill.level}
                      </span>
                    </div>
                    <Progress
                      value={LEVEL_VALUES[skill.level] || 0}
                      showLabel={false}
                    />
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                  No skills yet. Add your first skill!
                </p>
              )}
            </div>

            {/* Daily Rate */}
            {dailyRate && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Euro className="w-5 h-5" />
                    <span className="text-sm">Daily Rate</span>
                  </div>
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    {dailyRate.toFixed(0)}€
                  </span>
                </div>
              </div>
            )}

            {/* Flip hint */}
            <div className="absolute bottom-4 right-4 text-xs text-gray-400 dark:text-gray-500">
              Click to flip
            </div>
          </div>
        </div>

        {/* Verso - Back Card */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-2xl overflow-hidden",
            "bg-gradient-to-br from-white via-white to-gray-50",
            "dark:from-gray-800 dark:via-gray-800 dark:to-gray-900",
            "border border-gray-200 dark:border-gray-700",
            "shadow-2xl backdrop-blur-sm"
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10" />
          <div className="relative z-10 p-8 h-full overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              All Skills
            </h3>

            {Object.entries(skillsByCategory).map(([category, skills]) => {
              if (skills.length === 0) return null

              return (
                <div key={category} className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    {category}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {skills.map((skill, index) => (
                      <div
                        key={index}
                        className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {skill.technologyName}
                          </span>
                          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                            {LEVEL_NAMES[skill.level] || skill.level}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Unlocked: {new Date(skill.unlockedAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            {allSkills.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  No skills yet. Add your first skill!
                </p>
              </div>
            )}

            {/* Flip hint */}
            <div className="absolute bottom-4 right-4 text-xs text-gray-400 dark:text-gray-500">
              Click to flip back
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
