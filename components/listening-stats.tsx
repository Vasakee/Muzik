import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

const genreStats = [
  { genre: "Electronic", percentage: 35, color: "bg-blue-500" },
  { genre: "Pop", percentage: 25, color: "bg-pink-500" },
  { genre: "Rock", percentage: 20, color: "bg-red-500" },
  { genre: "Hip-Hop", percentage: 15, color: "bg-purple-500" },
  { genre: "Jazz", percentage: 5, color: "bg-yellow-500" },
]

export function ListeningStats() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Music Taste</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {genreStats.map((stat) => (
            <div key={stat.genre} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{stat.genre}</span>
                <span className="text-muted-foreground">{stat.percentage}%</span>
              </div>
              <Progress value={stat.percentage} className="h-2" />
            </div>
          ))}
        </div>

        <div className="pt-4 border-t space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total listening time</span>
            <span className="font-medium">127 hours</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Favorite time to listen</span>
            <span className="font-medium">Evening</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Discovery rate</span>
            <span className="font-medium">23 new tracks/week</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
