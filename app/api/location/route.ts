import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("q")

    if (!query || query.length < 3) {
      return NextResponse.json({ results: [] })
    }

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
      {
        headers: {
          "User-Agent": "GOATS App",
        },
      }
    )

    const data = await response.json()

    return NextResponse.json({
      results: data.map((item: any) => ({
        display_name: item.display_name,
        place_id: item.place_id,
      })),
    })
  } catch (error) {
    console.error("Location search error:", error)
    return NextResponse.json(
      { error: "Error searching location" },
      { status: 500 }
    )
  }
}
