"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { TechnologyCategory } from "@prisma/client"
import { TechnologyForm } from "./technology-form"
import { Edit, Trash2, Search } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Technology {
  id: string
  name: string
  category: TechnologyCategory
  createdAt: string
  testCount: number
  userSkillCount: number
}

export function TechnologyList() {
  const [technologies, setTechnologies] = useState<Technology[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [editingTech, setEditingTech] = useState<Technology | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const fetchTechnologies = async () => {
    try {
      const params = new URLSearchParams()
      if (categoryFilter !== "all") {
        params.append("category", categoryFilter)
      }
      if (search) {
        params.append("search", search)
      }

      const response = await fetch(`/api/admin/technologies?${params}`)
      if (!response.ok) throw new Error("Failed to fetch")
      const data = await response.json()
      setTechnologies(data.technologies)
    } catch (error) {
      console.error("Error fetching technologies:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTechnologies()
  }, [categoryFilter, search])

  const handleCreate = async (data: {
    name: string
    category: TechnologyCategory
  }) => {
    const response = await fetch("/api/admin/technologies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to create")
    }

    setShowForm(false)
    fetchTechnologies()
  }

  const handleUpdate = async (data: {
    name: string
    category: TechnologyCategory
  }) => {
    if (!editingTech) return

    const response = await fetch("/api/admin/technologies", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingTech.id, ...data }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to update")
    }

    setEditingTech(null)
    fetchTechnologies()
  }

  const handleDelete = async (id: string) => {
    const response = await fetch(`/api/admin/technologies?id=${id}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      const error = await response.json()
      alert(error.error || "Failed to delete")
      return
    }

    setDeleteConfirm(null)
    fetchTechnologies()
  }

  if (loading) {
    return <div className="text-center py-8">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Gestion des Technologies
        </h1>
        <Button onClick={() => setShowForm(true)}>Ajouter une technologie</Button>
      </div>

      {showForm && (
        <TechnologyForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingTech && (
        <TechnologyForm
          technology={editingTech}
          onSubmit={handleUpdate}
          onCancel={() => setEditingTech(null)}
        />
      )}

      <Card className="p-6">
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Rechercher une technologie..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="w-48">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">Toutes les catégories</option>
              <option value={TechnologyCategory.Software}>Software</option>
              <option value={TechnologyCategory.Data}>Data</option>
              <option value={TechnologyCategory.Security}>Security</option>
              <option value={TechnologyCategory.Ops}>Ops</option>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          {technologies.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucune technologie trouvée
            </div>
          ) : (
            technologies.map((tech) => (
              <div
                key={tech.id}
                className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {tech.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {tech.category} • {tech.testCount} tests • {tech.userSkillCount}{" "}
                    compétences utilisateur
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTech(tech)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteConfirm(tech.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer cette technologie ? Cette
              action est irréversible et supprimera également tous les tests et
              compétences associés.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Annuler
            </Button>
            <Button
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
