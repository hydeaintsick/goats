"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  User,
  Briefcase,
  DollarSign,
  FileText,
  HelpCircle,
  LogOut,
  Award,
  Shield,
  BarChart3,
  Settings,
  Cog,
  GraduationCap,
} from "lucide-react"
import { signOut, useSession } from "next-auth/react"

const userMenuItems = [
  {
    href: "/dashboard/account",
    label: "My Account",
    icon: User,
  },
  {
    href: "/dashboard/skills",
    label: "My Skills",
    icon: Award,
  },
  {
    href: "/dashboard/certificates",
    label: "My Certificates",
    icon: GraduationCap,
  },
  {
    href: "/dashboard/business",
    label: "My Business",
    icon: DollarSign,
  },
  {
    href: "/dashboard/offers",
    label: "My Offers",
    icon: FileText,
  },
  {
    href: "/dashboard/support",
    label: "Support",
    icon: HelpCircle,
  },
]

const adminMenuItems = [
  {
    href: "/dashboard/admin",
    label: "Dashboard",
    icon: BarChart3,
  },
  {
    href: "/dashboard/admin/technologies",
    label: "Technologies",
    icon: Settings,
  },
  {
    href: "/dashboard/admin/tests",
    label: "Tests",
    icon: FileText,
  },
  {
    href: "/dashboard/admin/config",
    label: "Configuration",
    icon: Cog,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === "ADMIN"
  const menuItems = isAdmin ? adminMenuItems : userMenuItems

  return (
    <div className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
            <Award className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white">GOATS</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard/admin" &&
              pathname.startsWith(item.href)) ||
            (item.href === "/dashboard/admin" &&
              pathname === "/dashboard/admin")

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                isActive
                  ? isAdmin
                    ? "bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 font-medium"
                    : "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 transition-colors w-full"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )
}
