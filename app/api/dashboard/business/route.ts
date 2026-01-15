import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateBusinessSchema = z.object({
  dailyRate: z.number().min(0, "Daily rate must be positive"),
})

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = updateBusinessSchema.parse(body)

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        dailyRate: validatedData.dailyRate,
      },
    })

    return NextResponse.json({
      success: true,
      dailyRate: updatedUser.dailyRate,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Update business error:", error)
    return NextResponse.json(
      { error: "Error updating daily rate" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { dailyRate: true },
    })

    return NextResponse.json({
      dailyRate: user?.dailyRate || null,
    })
  } catch (error) {
    console.error("Get business error:", error)
    return NextResponse.json(
      { error: "Error retrieving data" },
      { status: 500 }
    )
  }
}
