import { Award } from "lucide-react"

export function AuthFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="py-12 px-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
              <Award className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">GOATS</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
            <a href="#" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">Contact</a>
          </div>
        </div>
        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          © {currentYear} GOATS. All rights reserved. Revolutionizing tech talent acquisition.
        </div>
      </div>
    </footer>
  )
}
