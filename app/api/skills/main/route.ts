import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateMainSkillsSchema = z.object({
  skillIds: z.array(z.string()).length(3, "Must select exactly 3 main skills"),
})

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = updateMainSkillsSchema.parse(body)

    // Verify all skills belong to the user
    const userSkills = await prisma.userSkill.findMany({
      where: {
        id: { in: validatedData.skillIds },
        userId: session.user.id,
      },
    })

    if (userSkills.length !== validatedData.skillIds.length) {
      return NextResponse.json(
        { error: "Some skills do not belong to the user" },
        { status: 400 }
      )
    }

    // Reset all main skills
    await prisma.userSkill.updateMany({
      where: { userId: session.user.id },
      data: { isMainSkill: false },
    })

    // Set new main skills
    await prisma.userSkill.updateMany({
      where: {
        id: { in: validatedData.skillIds },
        userId: session.user.id,
      },
      data: { isMainSkill: true },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Update main skills error:", error)
    return NextResponse.json(
      { error: "Error updating main skills" },
      { status: 500 }
    )
  }
}
