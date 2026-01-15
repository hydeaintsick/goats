import { AuthHeader } from "@/components/layout/auth-header"
import { AuthFooter } from "@/components/layout/auth-footer"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white dark:from-gray-900 dark:to-gray-800 flex flex-col">
      <AuthHeader />
      <main className="flex-1 flex items-center justify-center pt-24 pb-12 px-6">
        <div className="w-full flex justify-center">
          {children}
        </div>
      </main>
      <AuthFooter />
    </div>
  )
}
