import { NextRequest, NextResponse } from "next/server"
import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth.config"

// Utiliser la configuration Edge-compatible pour le middleware
const { auth: middlewareAuth } = NextAuth(authConfig)

export default middlewareAuth((req) => {
  // Si l'utilisateur n'est pas authentifié, rediriger vers /login
  if (!req.auth) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  const userRole = req.auth.user?.role
  const pathname = req.nextUrl.pathname

  // Vérifier les permissions admin pour les routes /dashboard/admin/*
  if (pathname.startsWith("/dashboard/admin")) {
    if (userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }
  }

  // Bloquer l'accès aux routes utilisateur pour les admins
  if (userRole === "ADMIN") {
    const userRoutes = [
      "/dashboard/account",
      "/dashboard/skills",
      "/dashboard/business",
      "/dashboard/offers",
      "/dashboard/support",
    ]

    // Si l'admin essaie d'accéder à une route utilisateur, rediriger vers le dashboard admin
    if (userRoutes.some((route) => pathname.startsWith(route))) {
      return NextResponse.redirect(new URL("/dashboard/admin", req.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/dashboard/:path*", "/api/admin/:path*"],
}
