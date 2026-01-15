import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"

const LEVEL_NAMES: Record<string, string> = {
  I: "Rookie",
  II: "Apprentice",
  III: "Specialist",
  IV: "Expert",
  V: "GOAT",
}

export async function GET(
  request: NextRequest,
  { params }: { params: { skillId: string } | Promise<{ skillId: string }> }
) {
  try {
    // Handle both sync and async params (Next.js 16.1.2 vs newer versions)
    let skillId: string
    if (params instanceof Promise) {
      const resolved = await params
      skillId = resolved.skillId
    } else {
      skillId = params.skillId
    }

    if (!skillId || typeof skillId !== "string") {
      return NextResponse.json(
        { error: "Skill ID is required" },
        { status: 400 }
      )
    }

    // Fetch the skill with user and technology data
    const skill = await prisma.userSkill.findUnique({
      where: { id: skillId },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        technology: {
          select: {
            name: true,
          },
        },
      },
    })

    if (!skill) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404 }
      )
    }

    // Optional: Verify ownership (can be removed if certificates should be public)
    const session = await auth()
    if (session?.user?.id && skill.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      )
    }

    // Generate PDF using pdf-lib
    const pdfDoc = await PDFDocument.create()
    
    // Create landscape page (11 x 8.5 inches = 792 x 612 points)
    const page = pdfDoc.addPage([792, 612])
    const { width, height } = page.getSize()

    // Load fonts
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
    const helveticaObliqueFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique)

    // Colors
    const greenColor = rgb(0.0627, 0.7255, 0.5059) // #10b981
    const darkGrayColor = rgb(0.1216, 0.1608, 0.2235) // #1f2937
    const mediumGrayColor = rgb(0.2941, 0.3412, 0.3882) // #4b5563
    const lightGrayColor = rgb(0.4196, 0.4510, 0.5020) // #6b7280

    // Draw decorative border
    page.drawRectangle({
      x: 40,
      y: 40,
      width: width - 80,
      height: height - 80,
      borderColor: greenColor,
      borderWidth: 4,
    })

    // Draw decorative lines
    page.drawLine({
      start: { x: 60, y: height - 60 },
      end: { x: width - 60, y: height - 60 },
      thickness: 2,
      color: greenColor,
    })
    page.drawLine({
      start: { x: 60, y: 60 },
      end: { x: width - 60, y: 60 },
      thickness: 2,
      color: greenColor,
    })

    // Helper function to center text
    const centerText = (text: string, fontSize: number, font: any) => {
      const textWidth = font.widthOfTextAtSize(text, fontSize)
      return (width - textWidth) / 2
    }

    // Logo
    const logoText = "GOATS"
    page.drawText(logoText, {
      x: centerText(logoText, 48, helveticaBoldFont),
      y: height - 120,
      size: 48,
      font: helveticaBoldFont,
      color: greenColor,
    })

    // Title
    const titleText = "Certificate of Achievement"
    page.drawText(titleText, {
      x: centerText(titleText, 32, helveticaBoldFont),
      y: height - 200,
      size: 32,
      font: helveticaBoldFont,
      color: darkGrayColor,
    })

    // Certificate text
    const certText = "This certifies that"
    page.drawText(certText, {
      x: centerText(certText, 18, helveticaFont),
      y: height - 280,
      size: 18,
      font: helveticaFont,
      color: mediumGrayColor,
    })

    // Name
    const fullName = `${skill.user.firstName} ${skill.user.lastName}`
    page.drawText(fullName, {
      x: centerText(fullName, 36, helveticaBoldFont),
      y: height - 340,
      size: 36,
      font: helveticaBoldFont,
      color: greenColor,
    })

    // Achievement text
    const achievementText = "has successfully validated"
    page.drawText(achievementText, {
      x: centerText(achievementText, 18, helveticaFont),
      y: height - 400,
      size: 18,
      font: helveticaFont,
      color: mediumGrayColor,
    })

    // Technology name
    page.drawText(skill.technology.name, {
      x: centerText(skill.technology.name, 28, helveticaBoldFont),
      y: height - 460,
      size: 28,
      font: helveticaBoldFont,
      color: darkGrayColor,
    })

    // Level
    const levelName = LEVEL_NAMES[skill.level] || skill.level
    const levelText = `Level ${skill.level} - ${levelName}`
    page.drawText(levelText, {
      x: centerText(levelText, 24, helveticaBoldFont),
      y: height - 520,
      size: 24,
      font: helveticaBoldFont,
      color: greenColor,
    })

    // Date
    const formattedDate = skill.unlockedAt.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    const dateText = `on ${formattedDate}`
    page.drawText(dateText, {
      x: centerText(dateText, 16, helveticaFont),
      y: height - 560,
      size: 16,
      font: helveticaFont,
      color: lightGrayColor,
    })

    // Footer
    const footerText = "at Goats"
    page.drawText(footerText, {
      x: centerText(footerText, 12, helveticaFont),
      y: 100,
      size: 12,
      font: helveticaFont,
      color: lightGrayColor,
    })

    // Signature line
    page.drawLine({
      start: { x: width / 2 - 200, y: 80 },
      end: { x: width / 2 + 200, y: 80 },
      thickness: 1,
      color: rgb(0.8196, 0.8353, 0.8588), // #d1d5db
    })

    const verificationText = "This certificate verifies the successful completion and validation of the specified skill level."
    const verificationTextWidth = helveticaFont.widthOfTextAtSize(verificationText, 10)
    const maxWidth = width - 120
    if (verificationTextWidth <= maxWidth) {
      page.drawText(verificationText, {
        x: centerText(verificationText, 10, helveticaFont),
        y: 60,
        size: 10,
        font: helveticaFont,
        color: lightGrayColor,
      })
    } else {
      // If text is too long, wrap it (simplified - pdf-lib doesn't have built-in wrapping)
      page.drawText(verificationText, {
        x: 60,
        y: 60,
        size: 10,
        font: helveticaFont,
        color: lightGrayColor,
        maxWidth: maxWidth,
      })
    }

    // Generate PDF bytes
    const pdfBytes = await pdfDoc.save()

    // Convert Uint8Array to Buffer for NextResponse
    const pdfBuffer = Buffer.from(pdfBytes)

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="certificate-${skill.technology.name}-${skill.level}.pdf"`,
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch (error) {
    console.error("Certificate generation error:", error)
    return NextResponse.json(
      { error: "Error generating certificate", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
