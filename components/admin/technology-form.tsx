"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { TechnologyCategory } from "@prisma/client"
import { Card } from "@/components/ui/card"

interface TechnologyFormProps {
  technology?: {
    id: string
    name: string
    category: TechnologyCategory
  }
  onSubmit: (data: { name: string; category: TechnologyCategory }) => Promise<void>
  onCancel?: () => void
}

export function TechnologyForm({
  technology,
  onSubmit,
  onCancel,
}: TechnologyFormProps) {
  const [name, setName] = useState(technology?.name || "")
  const [category, setCategory] = useState<TechnologyCategory>(
    technology?.category || TechnologyCategory.Software
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError("Le nom est requis")
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({ name: name.trim(), category })
      if (!technology) {
        // Reset form if creating new
        setName("")
        setCategory(TechnologyCategory.Software)
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        {technology ? "Modifier la technologie" : "Ajouter une technologie"}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Nom</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: React.js"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <Label htmlFor="category">Catégorie</Label>
          <Select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as TechnologyCategory)}
            disabled={isSubmitting}
          >
            <option value={TechnologyCategory.Software}>Software</option>
            <option value={TechnologyCategory.Data}>Data</option>
            <option value={TechnologyCategory.Security}>Security</option>
            <option value={TechnologyCategory.Ops}>Ops</option>
          </Select>
        </div>

        {error && (
          <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
        )}

        <div className="flex gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Enregistrement..."
              : technology
                ? "Modifier"
                : "Ajouter"}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
          )}
        </div>
      </form>
    </Card>
  )
}
