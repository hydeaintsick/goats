"use client"

import * as React from "react"
import { Check, X } from "lucide-react"
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const LEVEL_NAMES: Record<string, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

interface UserSkill {
  id?: string
  technologyName: string
  level: string
  category: string
}

interface MainSkillsEditorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  allSkills: UserSkill[]
  currentMainSkills: UserSkill[]
  onSave: (skillIds: string[]) => Promise<void>
}

export function MainSkillsEditor({
  open,
  onOpenChange,
  allSkills,
  currentMainSkills,
  onSave,
}: MainSkillsEditorProps) {
  const [selectedSkillIds, setSelectedSkillIds] = React.useState<Set<string>>(
    new Set(currentMainSkills.map((s) => s.id).filter((id): id is string => !!id))
  )
  const [isSaving, setIsSaving] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      setSelectedSkillIds(
        new Set(currentMainSkills.map((s) => s.id).filter((id): id is string => !!id))
      )
    }
  }, [open, currentMainSkills])

  const handleToggleSkill = (skillId: string) => {
    if (!skillId) return // Guard against undefined IDs
    
    setSelectedSkillIds((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(skillId)) {
        newSet.delete(skillId)
      } else {
        if (newSet.size < 3) {
          newSet.add(skillId)
        }
      }
      return newSet
    })
  }

  const handleSave = async () => {
    if (selectedSkillIds.size !== 3) {
      alert("Please select exactly 3 main skills")
      return
    }

    // Filter out any undefined IDs (shouldn't happen, but TypeScript safety)
    const validSkillIds = Array.from(selectedSkillIds).filter((id): id is string => !!id)
    
    if (validSkillIds.length !== 3) {
      alert("Please select exactly 3 main skills with valid IDs")
      return
    }

    setIsSaving(true)
    try {
      await onSave(validSkillIds)
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving main skills:", error)
      alert("Error saving main skills. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const selectedCount = selectedSkillIds.size

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader onClose={() => onOpenChange(false)}>
        <DialogTitle>Organize Main Skills</DialogTitle>
      </DialogHeader>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              Select exactly 3 skills to display on your card. These will be shown as your main skills.
            </p>
            <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mt-2">
              Selected: {selectedCount} / 3
            </p>
          </div>

          {allSkills.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No skills available. Add skills first!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {allSkills.map((skill, index) => {
                const skillId = skill.id || `skill-${index}`
                const isSelected = skill.id ? selectedSkillIds.has(skill.id) : false
                const isDisabled = !isSelected && selectedSkillIds.size >= 3

                return (
                  <button
                    key={skillId}
                    onClick={() => skill.id && !isDisabled && handleToggleSkill(skill.id)}
                    disabled={isDisabled}
                    className={cn(
                      "text-left p-4 rounded-lg border-2 transition-all",
                      isSelected
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : isDisabled
                        ? "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-50 cursor-not-allowed"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {skill.technologyName}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                            {LEVEL_NAMES[skill.level] || skill.level}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {skill.category}
                          </span>
                        </div>
                      </div>
                      <div
                        className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                          isSelected
                            ? "border-green-500 bg-green-500"
                            : "border-gray-300 dark:border-gray-600"
                        )}
                      >
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={selectedCount !== 3 || isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
