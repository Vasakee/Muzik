"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { MusicPlayer } from "@/components/music-player"
import { TrackList, Track } from "@/components/track-list"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Loader2, Music, User, Wallet } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

type ArtistProfile = {
  id: string
  display_name: string | null
  wallet_address: string | null
}

export default function ArtistProfilePage({ params }: { params: { id: string } }) {
  const [artist, setArtist] = useState<ArtistProfile | null>(null)
  const [tracks, setTracks] = useState<Track[]>([])
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchArtistData = async () => {
      if (!params.id) return

      setIsLoading(true)

      // Fetch artist profile
      const { data: artistData, error: artistError } = await supabase
        .from("profiles")
        .select("id, display_name, wallet_address")
        .eq("id", params.id)
        .single()

      if (artistError) {
        console.error("Error fetching artist profile:", artistError)
      } else {
        setArtist(artistData)
      }

      // Fetch artist tracks
      const { data: tracksData, error: tracksError } = await supabase
        .from("tracks")
        .select("*, artist:profiles(display_name)")
        .eq("artist_id", params.id)
        .order("created_at", { ascending: false })

      if (tracksError) {
        console.error("Error fetching artist tracks:", tracksError)
      } else {
        setTracks(tracksData as Track[])
      }

      setIsLoading(false)
    }

    fetchArtistData()
  }, [params.id])

  const handleTrackSelect = (track: Track) => {
    setCurrentTrack(track)
    setIsPlaying(true)
  }

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="text-center py-20">
          <Loader2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-spin" />
          <h3 className="text-lg font-medium">Loading Artist Profile...</h3>
        </div>
      </div>
    )
  }

  if (!artist) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="text-center py-20">
          <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium">Artist Not Found</h3>
          <p className="text-muted-foreground">This artist profile could not be found.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-24">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Artist Header */}
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-12">
          <Avatar className="h-32 w-32 border-4 border-primary">
            <AvatarFallback className="text-4xl bg-gradient-to-br from-accent to-primary text-primary-foreground">
              {artist.display_name?.charAt(0).toUpperCase() || "A"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-4xl font-bold">{artist.display_name || "Unnamed Artist"}</h1>
            <p className="text-muted-foreground flex items-center gap-2 mt-2">
              <Wallet className="h-4 w-4" />
              {artist.wallet_address ? `${artist.wallet_address.slice(0, 6)}...${artist.wallet_address.slice(-4)}` : "No wallet linked"}
            </p>
          </div>
        </div>

        {/* Artist Tracks */}
        <h2 className="text-2xl font-bold mb-6">Tracks by {artist.display_name}</h2>
        {tracks.length > 0 ? (
          <TrackList tracks={tracks} currentTrack={currentTrack} isPlaying={isPlaying} onTrackSelect={handleTrackSelect} onTogglePlay={handleTogglePlay} showArtist={false} />
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <Music className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">This artist hasn't uploaded any tracks yet.</p>
            </CardContent>
          </Card>
        )}
      </div>

      <MusicPlayer track={currentTrack} playlist={tracks} isPlaying={isPlaying} onTrackChange={handleTrackSelect} onTogglePlay={handleTogglePlay} />
    </div>
  )
}