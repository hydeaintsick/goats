import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText } from "lucide-react"

export default function OffersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">My Offers</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          View your offers and applications
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
            <CardTitle>Coming Soon</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription>
            This feature will be available soon. You will be able to
            view and manage your job offers here.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  )
}
