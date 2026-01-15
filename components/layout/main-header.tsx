"use client"

import Link from "next/link"
import { Award } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme/theme-toggle"

interface MainHeaderProps {
  showAuthButton?: boolean
}

export function MainHeader({ showAuthButton = true }: MainHeaderProps) {
  return (
    <header className="fixed top-0 w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-50 transition-all duration-300 shadow-sm">
      <nav className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 animate-slide-in-left">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
            <Award className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">GOATS</span>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-gray-900 dark:text-gray-200 hover:text-green-600 dark:hover:text-green-400 transition-colors relative group font-semibold">
            Features
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-500 dark:bg-green-400 group-hover:w-full transition-all duration-300"></span>
          </a>
          <a href="#how-it-works" className="text-gray-900 dark:text-gray-200 hover:text-green-600 dark:hover:text-green-400 transition-colors relative group font-semibold">
            How It Works
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-500 dark:bg-green-400 group-hover:w-full transition-all duration-300"></span>
          </a>
          <a href="#pricing" className="text-gray-900 dark:text-gray-200 hover:text-green-600 dark:hover:text-green-400 transition-colors relative group font-semibold">
            Pricing
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-500 dark:bg-green-400 group-hover:w-full transition-all duration-300"></span>
          </a>
          <a href="#testimonials" className="text-gray-900 dark:text-gray-200 hover:text-green-600 dark:hover:text-green-400 transition-colors relative group font-semibold">
            Testimonials
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-500 dark:bg-green-400 group-hover:w-full transition-all duration-300"></span>
          </a>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          {showAuthButton && (
            <Link href="/login">
              <Button variant="secondary" size="sm" className="animate-slide-in-right hover:scale-105 transition-transform dark:bg-gray-800 dark:hover:bg-gray-700">
                Log In
              </Button>
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
