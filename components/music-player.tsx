"use client"

import { useState, useRef, useEffect, useRef as useMutableRef } from "react"
import { useAccount, useReadContract } from "wagmi"
import { SUBSCRIPTION_ADDRESS, subscriptionAbi } from "@/lib/contracts"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Slider } from "@/components/ui/slider"
import { Play, Pause, SkipBack, SkipForward, Volume2, Heart, Shuffle, Repeat } from "lucide-react"
import { Track } from "@/components/track-list"

interface MusicPlayerProps {
  track: Track | null
  playlist: Track[]
  isPlaying: boolean
  onTrackChange?: (track: Track) => void
  onTogglePlay: () => void
}

export function MusicPlayer({ track, playlist, isPlaying, onTrackChange, onTogglePlay }: MusicPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(75)
  const [isLiked, setIsLiked] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const lastLoggedSecond = useMutableRef(0)
  const { address, isConnected } = useAccount()
  const { data: hasAccess } = useReadContract({
    address: SUBSCRIPTION_ADDRESS as `0x${string}`,
    abi: subscriptionAbi as any,
    functionName: "hasAccess",
    args: [address as `0x${string}`],
    query: { enabled: !!address },
  })
  const [freePlays, setFreePlays] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem("muzeek_free_plays")
      if (raw) setFreePlays(JSON.parse(raw))
    } catch {}
  }, [])

  const recordFreePlay = (trackId: string) => {
    try {
      const current = new Set<string>(freePlays)
      if (!current.has(trackId)) {
        current.add(trackId)
        const arr = Array.from(current)
        setFreePlays(arr)
        localStorage.setItem("muzeek_free_plays", JSON.stringify(arr))
      }
    } catch {}
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = async () => {
      setCurrentTime(audio.currentTime)
      const rounded = Math.floor(audio.currentTime)
      if (rounded > 0 && track && rounded % 15 === 0 && rounded !== lastLoggedSecond.current) {
        lastLoggedSecond.current = rounded
        try {
          await fetch("/api/streams", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ trackId: track.id, durationSeconds: 15 }),
          })
        } catch {}
      }
    }
    const handleEnded = () => {
      onTogglePlay()
      // Auto-play next track
      const currentIndex = playlist.findIndex((t) => t.id === track?.id)
      if (currentIndex < playlist.length - 1) {
        onTrackChange?.(playlist[currentIndex + 1])
      }
    }

    audio.addEventListener("timeupdate", updateTime)
    audio.addEventListener("ended", handleEnded)

    return () => {
      audio.removeEventListener("timeupdate", updateTime)
      audio.removeEventListener("ended", handleEnded)
    }
  }, [track, playlist, onTrackChange, lastLoggedSecond, onTogglePlay])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.play().catch((e) => console.error("Error playing audio:", e))
    } else {
      audio.pause()
    }
  }, [isPlaying, track]) // Re-run when play state or track changes

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100
    }
  }, [volume])

  const togglePlay = () => {
    if (!audioRef.current || !track) return
    // Access gating with free tier: allow up to 3 distinct tracks without subscription
    if (!hasAccess) {
      const freeRemaining = Math.max(0, 3 - new Set(freePlays).size)
      const allowed = freeRemaining > 0 && !!track
      if (!allowed) {
        // eslint-disable-next-line no-alert
        alert("Free tier limit reached (3 songs). Please subscribe to continue listening.")
        return
      }
      if (track) recordFreePlay(track.id)
    }
    onTogglePlay()
  }

  const handleSeek = (value: number[]) => {
    if (audioRef.current && track) {
      const newTime = (value[0] / 100) * track.duration_seconds
      audioRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const playPrevious = () => {
    const currentIndex = playlist.findIndex((t) => t.id === track?.id)
    if (currentIndex > 0) {
      onTrackChange?.(playlist[currentIndex - 1])
    }
  }

  const playNext = () => {
    const currentIndex = playlist.findIndex((t) => t.id === track?.id)
    if (currentIndex < playlist.length - 1) {
      onTrackChange?.(playlist[currentIndex + 1])
    }
  }

  if (!track) {
    return (
      <Card className="fixed bottom-0 left-0 right-0 p-4 bg-card/95 backdrop-blur-sm border-t">
        <div className="text-center text-muted-foreground">Select a track to start playing</div>
      </Card>
    )
  }

  return (
    <>
      <audio ref={audioRef} src={track.audio_url} />
      <Card className="fixed bottom-0 left-0 right-0 p-4 bg-card/95 backdrop-blur-sm border-t">
        <div className="flex items-center gap-4">
          {/* Track Info */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center">
              {track.cover_url ? (
                <img
                  src={track.cover_url || "/placeholder.svg"}
                  alt={track.title}
                  className="w-full h-full object-cover rounded-md"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-accent to-primary rounded-md" />
              )}
            </div>
            <div className="min-w-0">
              <div className="font-medium truncate">{track.title}</div>
              <div className="text-sm text-muted-foreground truncate">{track.artist.display_name}</div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsLiked(!isLiked)}>
              <Heart className={`h-4 w-4 ${isLiked ? "fill-accent text-accent" : ""}`} />
            </Button>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-2 flex-1 max-w-md">
            {!hasAccess && (
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary">
                  Free plays left: {Math.max(0, 3 - new Set(freePlays).size)}
                </Badge>
                <Button asChild size="sm">
                  <Link href="/subscription">Subscribe</Link>
                </Button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <Shuffle className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={playPrevious}>
                <SkipBack className="h-4 w-4" />
              </Button>
              <Button size="icon" onClick={togglePlay}>
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={playNext}>
                <SkipForward className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon">
                <Repeat className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="text-xs text-muted-foreground">{formatTime(currentTime)}</span>
              <Slider
                value={[track.duration_seconds > 0 ? (currentTime / track.duration_seconds) * 100 : 0]}
                onValueChange={handleSeek}
                className="flex-1"
                max={100}
                step={1}
              />
              <span className="text-xs text-muted-foreground">{formatTime(track.duration_seconds)}</span>
            </div>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
            <Volume2 className="h-4 w-4" />
            <Slider
              value={[volume]}
              onValueChange={(value) => setVolume(value[0])}
              className="w-24"
              max={100}
              step={1}
            />
          </div>
        </div>
      </Card>
    </>
  )
}
