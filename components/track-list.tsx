"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Play, Pause, Heart, MoreHorizontal } from "lucide-react"

export interface Track {
  id: string
  title: string
  artist: { display_name: string }
  duration_seconds: number
  audio_url: string
  cover_url?: string
  plays?: number
  created_at: string
}

export interface TrackListProps {
  tracks: Track[]
  currentTrack?: Track | null
  isPlaying?: boolean
  onTrackSelect: (track: Track) => void
  onTogglePlay: () => void
  showArtist?: boolean
}

export function TrackList({
  tracks,
  currentTrack,
  isPlaying = false,
  onTrackSelect,
  onTogglePlay,
  showArtist = true,
}: TrackListProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatPlays = (plays: number) => {
    if (plays >= 1000000) return `${(plays / 1000000).toFixed(1)}M`
    if (plays >= 1000) return `${(plays / 1000).toFixed(1)}K`
    return plays.toString()
  }

  return (
    <div className="space-y-2">
      {tracks.map((track, index) => {
        console.log("track: ", track)
        const isCurrentTrack = currentTrack?.id === track.id

        return (
          <Card key={track.id} className={`group hover:bg-muted/50 transition-colors ${isCurrentTrack ? "bg-muted" : ""}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                {/* Track Number / Play Button */}
                <div className="w-8 flex items-center justify-center">
                  {isCurrentTrack ? (
                    <Button variant="ghost" size="icon" onClick={onTogglePlay} className="h-8 w-8">
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onTrackSelect(track)}
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 hover:opacity-100"
                    >
                      <Play className="h-4 w-4" />
                    </Button>
                  )}
                  <span className={`text-sm text-muted-foreground ${isCurrentTrack || "group-hover:hidden"}`}>
                    {index + 1}
                  </span>
                </div>

                {/* Cover Art */}
                <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center overflow-hidden">
                  {track.cover_url ? (
                    <img
                      src={track.cover_url || "/placeholder.svg"}
                      alt={track.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-accent to-primary" />
                  )}
                </div>

                {/* Track Info */}
                <div className="flex-1 min-w-0">
                  <div className={`font-medium truncate ${isCurrentTrack ? "text-accent" : ""}`}>{track.title}</div>
                  {showArtist && <div className="text-sm text-muted-foreground truncate">{track.artist.display_name}</div>}
                </div>

                {/* Stats */}
                <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
                  {track.plays && <span>{formatPlays(track.plays)} plays</span>}
                  <span>{formatTime(track.duration_seconds)}</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {/* <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Heart className="h-4 w-4" />
                  </Button> */}
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
