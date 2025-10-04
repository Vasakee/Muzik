"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { MusicPlayer } from "@/components/music-player"
import { TrackList } from "@/components/track-list"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Search, TrendingUp, Clock, Heart, Loader2, Music } from "lucide-react"
import { Track } from "@/components/track-list"
import { supabase } from "@/lib/supabaseClient"


const genres = ["All", "Pop", "Rock", "Hip-Hop", "Electronic", "Jazz", "Classical", "R&B"]

export default function DiscoverPage() {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [tracks, setTracks] = useState<Track[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("All")
  const [sortBy, setSortBy] = useState<"trending" | "recent" | "popular">("trending")
  const [isLoading, setIsLoading] = useState(true)

  const filteredTracks = tracks.filter((track) => {
    const matchesSearch =
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.display_name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const sortedTracks = [...filteredTracks].sort((a, b) => {
    switch (sortBy) {
      case "recent":
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      case "popular":
        return (b.plays || 0) - (a.plays || 0)
      default: // trending
        return (b.plays || 0) - (a.plays || 0)
    }
  })

  useEffect(() => {
    const fetchTracks = async () => {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("tracks")
        .select(`
          id,
          title,
          audio_url,
          cover_url,
          duration_seconds,
          artist:profiles (
            display_name
          )
        `)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching tracks:", error)
      } else if (data) {
        setTracks(data as Track[])
      }
      setIsLoading(false)
    }

    fetchTracks()
  }, [])

  const handleTrackSelect = (track: Track) => {
    setCurrentTrack(track)
    setIsPlaying(true)
  }

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  return (
    <div className="min-h-screen pb-24">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Discover Music</h1>
          <p className="text-muted-foreground">Find your next favorite track</p>
        </div>

        {/* Search and Filters */}
        <div className="space-y-6 mb-8">
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tracks, artists..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Genre Filter */}
          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Badge
                key={genre}
                variant={selectedGenre === genre ? "default" : "secondary"}
                className="cursor-pointer"
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </Badge>
            ))}
          </div>

          {/* Sort Options */}
          <div className="flex gap-2">
            <Button
              variant={sortBy === "trending" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("trending")}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Trending
            </Button>
            <Button variant={sortBy === "recent" ? "default" : "outline"} size="sm" onClick={() => setSortBy("recent")}>
              <Clock className="h-4 w-4 mr-2" />
              Recent
            </Button>
            <Button
              variant={sortBy === "popular" ? "default" : "outline"}
              size="sm"
              onClick={() => setSortBy("popular")}
            >
              <Heart className="h-4 w-4 mr-2" />
              Popular
            </Button>
          </div>
        </div>

        {/* Featured Section */}
        {isLoading ? (
          <div className="mb-8">
            <Skeleton className="h-8 w-48 mb-6" />
            <div className="grid md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <Skeleton className="aspect-square rounded-lg mb-3" />
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Featured This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {tracks.slice(0, 3).map((track) => (
                  <div key={track.id} className="group cursor-pointer" onClick={() => handleTrackSelect(track)}>
                    <div className="aspect-square bg-gradient-to-br from-accent to-primary rounded-lg mb-3 relative overflow-hidden">
                      {track.cover_url && (
                        <img
                          src={track.cover_url}
                          alt={track.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-0 h-0 border-l-[8px] border-l-white border-y-[6px] border-y-transparent ml-1" />
                        </div>
                      </div>
                    </div>
                    <h3 className="font-medium truncate">{track.title}</h3>
                    <p className="text-sm text-muted-foreground truncate">{track.artist.display_name}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Track List */}
        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-spin" />
            <h3 className="text-lg font-medium">Loading Tracks...</h3>
          </div>
        ) : sortedTracks.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>All Tracks ({sortedTracks.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <TrackList
                tracks={sortedTracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onTrackSelect={handleTrackSelect}
                onTogglePlay={handleTogglePlay}
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Music className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No tracks found</h3>
              <p className="text-muted-foreground">
                No tracks match your search query. Try another search.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Music Player */}
      <MusicPlayer
        track={currentTrack}
        playlist={sortedTracks}
        isPlaying={isPlaying}
        onTrackChange={handleTrackSelect}
        onTogglePlay={handleTogglePlay}
      />
    </div>
  )
}
