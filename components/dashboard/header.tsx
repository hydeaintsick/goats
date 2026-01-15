"use client"

import { useSession } from "next-auth/react"
import Image from "next/image"
import { ThemeToggle } from "@/components/theme/theme-toggle"

export function Header() {
  const { data: session } = useSession()

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        {session?.user?.image ? (
          <Image
            src={session.user.image}
            alt="Profile"
            width={40}
            height={40}
            className="rounded-full"
          />
        ) : (
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-medium">
            {session?.user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
        )}
        <div className="hidden md:block">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {session?.user?.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{session?.user?.email}</p>
        </div>
      </div>
    </header>
  )
}
