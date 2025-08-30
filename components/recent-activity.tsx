import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Play, Heart, MessageCircle, Share, DollarSign } from "lucide-react"

const activities = [
  {
    id: 1,
    type: "play",
    user: "Sarah Johnson",
    action: "played your track",
    track: "Midnight Dreams",
    time: "2 minutes ago",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 2,
    type: "like",
    user: "Mike Chen",
    action: "liked",
    track: "Electric Pulse",
    time: "5 minutes ago",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 3,
    type: "comment",
    user: "Emma Wilson",
    action: "commented on",
    track: "Ocean Breeze",
    time: "12 minutes ago",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 4,
    type: "share",
    user: "Alex Rodriguez",
    action: "shared",
    track: "Urban Jungle",
    time: "1 hour ago",
    avatar: "/placeholder.svg?height=32&width=32",
  },
  {
    id: 5,
    type: "revenue",
    user: "Platform",
    action: "earned $12.50 from",
    track: "Starlight Serenade",
    time: "2 hours ago",
    avatar: "/placeholder.svg?height=32&width=32",
  },
]

const getActivityIcon = (type: string) => {
  switch (type) {
    case "play":
      return <Play className="h-4 w-4 text-blue-500" />
    case "like":
      return <Heart className="h-4 w-4 text-red-500" />
    case "comment":
      return <MessageCircle className="h-4 w-4 text-green-500" />
    case "share":
      return <Share className="h-4 w-4 text-purple-500" />
    case "revenue":
      return <DollarSign className="h-4 w-4 text-yellow-500" />
    default:
      return <Play className="h-4 w-4" />
  }
}

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={activity.avatar || "/placeholder.svg"} />
                <AvatarFallback>{activity.user.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium">{activity.user}</span> {activity.action}{" "}
                  <span className="font-medium">{activity.track}</span>
                </p>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
              {getActivityIcon(activity.type)}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
