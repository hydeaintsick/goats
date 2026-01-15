import NextAuth from "next-auth"
import { authConfig } from "./auth.config"

// Configuration complète pour Node.js runtime (API routes, Server Components)
export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  trustHost: true,
  secret: process.env.NEXTAUTH_SECRET,
})
