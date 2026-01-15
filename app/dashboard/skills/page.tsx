"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SkillCard } from "@/components/dashboard/skill-card"
import { SkillSearchModal } from "@/components/dashboard/skill-search-modal"
import { MainSkillsEditor } from "@/components/dashboard/main-skills-editor"
import { Card } from "@/components/ui/card"

interface Technology {
  id: string
  name: string
  category: string
}

interface UserData {
  firstName: string
  lastName: string
  location: string
  profilePhoto?: string | null
  dailyRate?: number | null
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

export default function SkillsPage() {
  const router = useRouter()
  const [userData, setUserData] = React.useState<UserData | null>(null)
  const [mainSkills, setMainSkills] = React.useState<MainSkill[]>([])
  const [allSkills, setAllSkills] = React.useState<UserSkill[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [searchModalOpen, setSearchModalOpen] = React.useState(false)
  const [mainSkillsEditorOpen, setMainSkillsEditorOpen] = React.useState(false)

  React.useEffect(() => {
    loadSkills()
  }, [])

  const loadSkills = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/skills")
      if (response.ok) {
        const data = await response.json()
        setUserData(data.user)
        setMainSkills(data.mainSkills || [])
        setAllSkills(data.allSkills || [])
      }
    } catch (error) {
      console.error("Error loading skills:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectTechnology = (technology: Technology) => {
    // Redirect to technology detail page
    router.push(`/dashboard/skills/${technology.id}`)
  }

  const handleSaveMainSkills = async (skillIds: string[]) => {
    const response = await fetch("/api/skills/main", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skillIds }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to save main skills")
    }

    // Reload skills to reflect changes
    await loadSkills()
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Skills</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your skills and certifications
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      </div>
    )
  }

  if (!userData) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Skills</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your skills and certifications
          </p>
        </div>
        <Card className="p-6">
          <p className="text-gray-500 dark:text-gray-400">Error loading user data</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Skills</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your skills and certifications
        </p>
      </div>

      {/* Add Skill Button */}
      <div className="flex justify-end">
        <Button onClick={() => setSearchModalOpen(true)} size="lg">
          <Plus className="w-5 h-5 mr-2" />
          Add a Skill
        </Button>
      </div>

      {/* Skill Card */}
      <SkillCard
        firstName={userData.firstName}
        lastName={userData.lastName}
        location={userData.location}
        profilePhoto={userData.profilePhoto}
        dailyRate={userData.dailyRate}
        mainSkills={mainSkills}
        allSkills={allSkills}
        onEditMainSkills={() => setMainSkillsEditorOpen(true)}
      />

      {/* Modals */}
      <SkillSearchModal
        open={searchModalOpen}
        onOpenChange={setSearchModalOpen}
        onSelectTechnology={handleSelectTechnology}
      />

      <MainSkillsEditor
        open={mainSkillsEditorOpen}
        onOpenChange={setMainSkillsEditorOpen}
        allSkills={allSkills}
        currentMainSkills={mainSkills}
        onSave={handleSaveMainSkills}
      />
    </div>
  )
}
