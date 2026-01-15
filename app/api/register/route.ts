import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { validateTurnstileToken } from "next-turnstile"

const registerSchema = z.object({
  title: z.enum(["Mr", "Mrs"]),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dateOfBirth: z.string(),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  location: z.string().min(1, "Location is required"),
  profilePhoto: z.string().optional(),
  turnstileToken: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = registerSchema.parse(body)

    // Turnstile verification
    const turnstileResult = await validateTurnstileToken({
      token: validatedData.turnstileToken,
      secretKey: process.env.TURNSTILE_SECRET_KEY!,
    })

    if (!turnstileResult.success) {
      return NextResponse.json(
        { error: "Turnstile verification failed" },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "This email is already in use" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        title: validatedData.title,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        dateOfBirth: new Date(validatedData.dateOfBirth),
        email: validatedData.email,
        password: hashedPassword,
        location: validatedData.location,
        profilePhoto: validatedData.profilePhoto || null,
      },
    })

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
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

    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Error during registration" },
      { status: 500 }
    )
  }
}
