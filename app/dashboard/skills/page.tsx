import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Award } from "lucide-react"

export default function SkillsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Skills</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your skills and certifications
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
            <CardTitle>Coming Soon</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription>
            This feature will be available soon. You will be able to
            add and manage your technical skills here.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  )
}
