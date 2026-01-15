import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Vérifie si l'utilisateur actuel est un administrateur
 * @returns L'utilisateur admin ou null si non admin
 */
export async function requireAdmin() {
  const session = await auth()

  if (!session?.user) {
    return null
  }

  if (session.user.role !== "ADMIN") {
    return null
  }

  return session.user
}

/**
 * Helper pour vérifier les permissions admin dans les routes API
 * Retourne une NextResponse avec erreur 401/403 si non autorisé
 */
export async function checkAdminAuth(request: NextRequest) {
  const session = await auth()

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  if (session.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Forbidden - Admin access required" },
      { status: 403 }
    )
  }

  return null // Pas d'erreur, l'utilisateur est admin
}
