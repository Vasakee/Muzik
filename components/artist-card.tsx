"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, UserPlus, UserCheck } from "lucide-react"

interface ArtistCardProps {
  name: string
  genre?: string
  followers: number
  coverUrl?: string
  isFollowing?: boolean
  onPlay?: () => void
  onToggleFollow?: () => void
}

export function ArtistCard({
  name,
  genre,
  followers,
  coverUrl,
  isFollowing = false,
  onPlay,
  onToggleFollow,
}: ArtistCardProps) {
  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  return (
    <Card className="group hover:bg-muted/50 transition-colors">
      <CardContent className="p-4 text-center">
        {/* Artist Avatar */}
        <div className="relative w-20 h-20 mx-auto mb-3 rounded-full overflow-hidden">
          {coverUrl ? (
            <img src={coverUrl || "/placeholder.svg"} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-accent to-primary" />
          )}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button size="icon" variant="ghost" onClick={onPlay} className="h-8 w-8 bg-white/20 hover:bg-white/30">
              <Play className="h-4 w-4 text-white" />
            </Button>
          </div>
        </div>

        {/* Artist Info */}
        <h3 className="font-medium truncate mb-1">{name}</h3>
        {genre && (
          <Badge variant="secondary" className="text-xs mb-2">
            {genre}
          </Badge>
        )}
        <p className="text-xs text-muted-foreground mb-3">{formatFollowers(followers)} followers</p>

        {/* Follow Button */}
        <Button variant={isFollowing ? "outline" : "default"} size="sm" onClick={onToggleFollow} className="w-full">
          {isFollowing ? (
            <>
              <UserCheck className="h-4 w-4 mr-2" />
              Following
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4 mr-2" />
              Follow
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
