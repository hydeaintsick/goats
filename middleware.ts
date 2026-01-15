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
  return NextResponse.next()
})

export const config = {
  matcher: ["/dashboard/:path*"],
}
