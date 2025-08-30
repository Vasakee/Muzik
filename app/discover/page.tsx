"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { MusicPlayer } from "@/components/music-player"
import { TrackList } from "@/components/track-list"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, TrendingUp, Clock, Heart } from "lucide-react"

// Mock data
const mockTracks = [
  {
    id: "1",
    title: "Midnight Dreams",
    artist: "Luna Eclipse",
    duration: 245,
    audioUrl: "/placeholder.mp3",
    plays: 125000,
    uploadedAt: "2024-01-15",
  },
  {
    id: "2",
    title: "Electric Pulse",
    artist: "Neon Waves",
    duration: 198,
    audioUrl: "/placeholder.mp3",
    plays: 89000,
    uploadedAt: "2024-01-14",
  },
  {
    id: "3",
    title: "Ocean Breeze",
    artist: "Coastal Vibes",
    duration: 267,
    audioUrl: "/placeholder.mp3",
    plays: 156000,
    uploadedAt: "2024-01-13",
  },
  {
    id: "4",
    title: "Urban Jungle",
    artist: "City Sounds",
    duration: 223,
    audioUrl: "/placeholder.mp3",
    plays: 78000,
    uploadedAt: "2024-01-12",
  },
  {
    id: "5",
    title: "Starlight Serenade",
    artist: "Cosmic Harmony",
    duration: 289,
    audioUrl: "/placeholder.mp3",
    plays: 203000,
    uploadedAt: "2024-01-11",
  },
]

const genres = ["All", "Pop", "Rock", "Hip-Hop", "Electronic", "Jazz", "Classical", "R&B"]

export default function DiscoverPage() {
  const [currentTrack, setCurrentTrack] = useState<(typeof mockTracks)[0] | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("All")
  const [sortBy, setSortBy] = useState<"trending" | "recent" | "popular">("trending")

  const filteredTracks = mockTracks.filter((track) => {
    const matchesSearch =
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const sortedTracks = [...filteredTracks].sort((a, b) => {
    switch (sortBy) {
      case "recent":
        return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      case "popular":
        return (b.plays || 0) - (a.plays || 0)
      default: // trending
        return (b.plays || 0) - (a.plays || 0)
    }
  })

  const handleTrackSelect = (track: (typeof mockTracks)[0]) => {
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
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Featured This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {mockTracks.slice(0, 3).map((track) => (
                <div key={track.id} className="group cursor-pointer" onClick={() => handleTrackSelect(track)}>
                  <div className="aspect-square bg-gradient-to-br from-accent to-primary rounded-lg mb-3 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-0 h-0 border-l-[8px] border-l-white border-y-[6px] border-y-transparent ml-1" />
                      </div>
                    </div>
                  </div>
                  <h3 className="font-medium truncate">{track.title}</h3>
                  <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Track List */}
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
      </div>

      {/* Music Player */}
      <MusicPlayer track={currentTrack} playlist={sortedTracks} onTrackChange={setCurrentTrack} />
    </div>
  )
}
