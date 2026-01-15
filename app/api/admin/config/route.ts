import { NextRequest, NextResponse } from "next/server"
import { checkAdminAuth } from "@/lib/admin-auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { SkillLevel } from "@prisma/client"

const updateConfigSchema = z.object({
  questionsPerLevel: z.object({
    I: z.number().int().min(1).max(100),
    II: z.number().int().min(1).max(100),
    III: z.number().int().min(1).max(100),
    IV: z.number().int().min(1).max(100),
    V: z.number().int().min(1).max(100),
  }),
})

// GET: Récupérer les configurations actuelles
export async function GET(request: NextRequest) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    const config = await prisma.appConfig.findUnique({
      where: { key: "questionsPerLevel" },
    })

    // Si la config n'existe pas, retourner les valeurs par défaut
    if (!config) {
      const defaultConfig = {
        I: 10,
        II: 10,
        III: 10,
        IV: 10,
        V: 10,
      }
      return NextResponse.json({
        questionsPerLevel: defaultConfig,
      })
    }

    return NextResponse.json({
      questionsPerLevel: config.value as Record<SkillLevel, number>,
    })
  } catch (error) {
    console.error("Error fetching config:", error)
    return NextResponse.json(
      { error: "Error fetching configuration" },
      { status: 500 }
    )
  }
}

// PATCH: Mettre à jour le nombre de questions par niveau
export async function PATCH(request: NextRequest) {
  const authError = await checkAdminAuth(request)
  if (authError) {
    return authError
  }

  try {
    const body = await request.json()
    const validatedData = updateConfigSchema.parse(body)

    // Upsert la configuration
    const config = await prisma.appConfig.upsert({
      where: { key: "questionsPerLevel" },
      update: {
        value: validatedData.questionsPerLevel,
      },
      create: {
        key: "questionsPerLevel",
        value: validatedData.questionsPerLevel,
      },
    })

    return NextResponse.json({
      success: true,
      questionsPerLevel: config.value as Record<SkillLevel, number>,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Error updating config:", error)
    return NextResponse.json(
      { error: "Error updating configuration" },
      { status: 500 }
    )
  }
}
