"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Heart, MoreHorizontal } from "lucide-react"

interface PlaylistCardProps {
  title: string
  description?: string
  trackCount: number
  coverUrl?: string
  onPlay?: () => void
  isLiked?: boolean
  onToggleLike?: () => void
}

export function PlaylistCard({
  title,
  description,
  trackCount,
  coverUrl,
  onPlay,
  isLiked = false,
  onToggleLike,
}: PlaylistCardProps) {
  return (
    <Card className="group hover:bg-muted/50 transition-colors cursor-pointer">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Cover Art */}
          <div className="relative w-16 h-16 bg-gradient-to-br from-accent to-primary rounded-lg flex-shrink-0 overflow-hidden">
            {coverUrl ? (
              <img src={coverUrl || "/placeholder.svg"} alt={title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-accent to-primary" />
            )}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button size="icon" variant="ghost" onClick={onPlay} className="h-8 w-8 bg-white/20 hover:bg-white/30">
                <Play className="h-4 w-4 text-white" />
              </Button>
            </div>
          </div>

          {/* Playlist Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-medium truncate">{title}</h3>
            {description && <p className="text-sm text-muted-foreground truncate">{description}</p>}
            <p className="text-xs text-muted-foreground mt-1">{trackCount} tracks</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={onToggleLike} className="h-8 w-8">
              <Heart className={`h-4 w-4 ${isLiked ? "fill-accent text-accent" : ""}`} />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
