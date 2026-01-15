"use client"

import * as React from "react"
import { Search, X } from "lucide-react"
import { Dialog, DialogHeader, DialogTitle, DialogContent } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Technology {
  id: string
  name: string
  category: string
}

interface SkillSearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectTechnology: (technology: Technology) => void
}

export function SkillSearchModal({
  open,
  onOpenChange,
  onSelectTechnology,
}: SkillSearchModalProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [technologies, setTechnologies] = React.useState<Technology[]>([])
  const [filteredTechnologies, setFilteredTechnologies] = React.useState<Technology[]>([])
  const [isLoading, setIsLoading] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      loadTechnologies()
    }
  }, [open])

  React.useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredTechnologies(technologies.slice(0, 10))
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = technologies
        .filter((tech) => tech.name.toLowerCase().includes(query))
        .slice(0, 10)
      setFilteredTechnologies(filtered)
    }
  }, [searchQuery, technologies])

  const loadTechnologies = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/skills/technologies")
      if (response.ok) {
        const data = await response.json()
        setTechnologies(data.technologies || [])
        setFilteredTechnologies(data.technologies?.slice(0, 10) || [])
      }
    } catch (error) {
      console.error("Error loading technologies:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelect = (technology: Technology) => {
    onSelectTechnology(technology)
    setSearchQuery("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader onClose={() => onOpenChange(false)}>
        <DialogTitle>Add a Skill</DialogTitle>
      </DialogHeader>
      <DialogContent>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for a technology..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              Loading technologies...
            </div>
          ) : filteredTechnologies.length > 0 ? (
            <div className="max-h-96 overflow-y-auto space-y-2">
              {filteredTechnologies.map((tech) => (
                <button
                  key={tech.id}
                  onClick={() => handleSelect(tech)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700",
                    "hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                    "flex items-center justify-between"
                  )}
                >
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {tech.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {tech.category}
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    Select
                  </Button>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No technologies found
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
