import { NextRequest, NextResponse } from "next/server"
import { checkAdminAuth } from "@/lib/admin-auth"
import { prisma } from "@/lib/prisma"
import { TechnologyCategory } from "@prisma/client"
import { z } from "zod"

const createTechnologySchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.nativeEnum(TechnologyCategory),
})

const updateTechnologySchema = z.object({
  name: z.string().min(1).optional(),
  category: z.nativeEnum(TechnologyCategory).optional(),
})

// GET: Liste des technologies avec statistiques
export async function GET(request: NextRequest) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category") as TechnologyCategory | null
    const search = searchParams.get("search") || ""

    const where: any = {}
    if (category) {
      where.category = category
    }
    if (search) {
      where.name = {
        contains: search,
        mode: "insensitive",
      }
    }

    const technologies = await prisma.technology.findMany({
      where,
      include: {
        _count: {
          select: {
            tests: true,
            userSkills: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    })

    return NextResponse.json({
      technologies: technologies.map((tech) => ({
        id: tech.id,
        name: tech.name,
        category: tech.category,
        createdAt: tech.createdAt,
        testCount: tech._count.tests,
        userSkillCount: tech._count.userSkills,
      })),
    })
  } catch (error) {
    console.error("Error fetching technologies:", error)
    return NextResponse.json(
      { error: "Error fetching technologies" },
      { status: 500 }
    )
  }
}

// POST: Créer une technologie
export async function POST(request: NextRequest) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    const body = await request.json()
    const validatedData = createTechnologySchema.parse(body)

    // Vérifier si la technologie existe déjà
    const existing = await prisma.technology.findUnique({
      where: { name: validatedData.name },
    })

    if (existing) {
      return NextResponse.json(
        { error: "Technology already exists" },
        { status: 400 }
      )
    }

    const technology = await prisma.technology.create({
      data: {
        name: validatedData.name,
        category: validatedData.category,
      },
    })

    return NextResponse.json(
      {
        success: true,
        technology: {
          id: technology.id,
          name: technology.name,
          category: technology.category,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Error creating technology:", error)
    return NextResponse.json(
      { error: "Error creating technology" },
      { status: 500 }
    )
  }
}

// PATCH: Modifier une technologie
export async function PATCH(request: NextRequest) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: "Technology ID is required" },
        { status: 400 }
      )
    }

    const validatedData = updateTechnologySchema.parse(updateData)

    // Si le nom est modifié, vérifier qu'il n'existe pas déjà
    if (validatedData.name) {
      const existing = await prisma.technology.findFirst({
        where: {
          name: validatedData.name,
          id: { not: id },
        },
      })

      if (existing) {
        return NextResponse.json(
          { error: "A technology with this name already exists" },
          { status: 400 }
        )
      }
    }

    const technology = await prisma.technology.update({
      where: { id },
      data: validatedData,
    })

    return NextResponse.json({
      success: true,
      technology: {
        id: technology.id,
        name: technology.name,
        category: technology.category,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Error updating technology:", error)
    return NextResponse.json(
      { error: "Error updating technology" },
      { status: 500 }
    )
  }
}

// DELETE: Supprimer une technologie
export async function DELETE(request: NextRequest) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { error: "Technology ID is required" },
        { status: 400 }
      )
    }

    // Vérifier si la technologie existe
    const technology = await prisma.technology.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            tests: true,
            userSkills: true,
          },
        },
      },
    })

    if (!technology) {
      return NextResponse.json(
        { error: "Technology not found" },
        { status: 404 }
      )
    }

    // Supprimer la technologie (les relations seront supprimées en cascade)
    await prisma.technology.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: "Technology deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting technology:", error)
    return NextResponse.json(
      { error: "Error deleting technology" },
      { status: 500 }
    )
  }
}
