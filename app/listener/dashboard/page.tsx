"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { MusicPlayer } from "@/components/music-player"
import { TrackList } from "@/components/track-list"
import { PlaylistCard } from "@/components/playlist-card"
import { ArtistCard } from "@/components/artist-card"
import { ListeningStats } from "@/components/listening-stats"
import { StatsCard } from "@/components/stats-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Heart, Clock, TrendingUp, Search, Settings, Plus, Shuffle, Music, Users, Headphones } from "lucide-react"
import Link from "next/link"

// Define the Track interface to match the expected type
interface Track {
  id: string
  title: string
  artist: string
  duration: number
  audioUrl: string
  plays?: number // Make plays optional to match the expected Track type
  uploadedAt: string
}

// Mock data with proper typing
const recentTracks: Track[] = [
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
]

const playlists = [
  { id: "1", title: "Chill Vibes", description: "Perfect for relaxing", trackCount: 24, isLiked: true },
  { id: "2", title: "Workout Mix", description: "High energy tracks", trackCount: 18, isLiked: false },
  { id: "3", title: "Focus Flow", description: "Concentration music", trackCount: 31, isLiked: true },
  { id: "4", title: "Night Drive", description: "Late night cruising", trackCount: 15, isLiked: false },
]

const followedArtists = [
  { id: "1", name: "Luna Eclipse", genre: "Electronic", followers: 45000, isFollowing: true },
  { id: "2", name: "Neon Waves", genre: "Synthwave", followers: 32000, isFollowing: true },
  { id: "3", name: "Coastal Vibes", genre: "Ambient", followers: 28000, isFollowing: true },
  { id: "4", name: "City Sounds", genre: "Hip-Hop", followers: 67000, isFollowing: false },
]

export default function ListenerDashboard() {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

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

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
            <p className="text-muted-foreground">Discover new music and enjoy your favorites</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/listener/profile">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Link>
            </Button>
            <Button asChild>
              <Link href="/discover">
                <Search className="h-4 w-4 mr-2" />
                Discover Music
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Hours Listened"
            value="127"
            change="This month"
            changeType="neutral"
            icon={Headphones}
            description="Keep discovering new music"
          />
          <StatsCard
            title="Favorite Tracks"
            value="342"
            change="+12 this week"
            changeType="positive"
            icon={Heart}
            description="Songs you've liked"
          />
          <StatsCard
            title="Following"
            value="28"
            change="Artists you follow"
            changeType="neutral"
            icon={Users}
            description="Stay updated with releases"
          />
          <StatsCard
            title="Playlists"
            value="15"
            change="+2 this month"
            changeType="positive"
            icon={Music}
            description="Your curated collections"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
            <Shuffle className="h-6 w-6" />
            <span className="text-sm">Shuffle All</span>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
            <Heart className="h-6 w-6" />
            <span className="text-sm">Liked Songs</span>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
            <Clock className="h-6 w-6" />
            <span className="text-sm">Recently Played</span>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
            <Plus className="h-6 w-6" />
            <span className="text-sm">New Playlist</span>
          </Button>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Recently Played */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recently Played</CardTitle>
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </CardHeader>
              <CardContent>
                <TrackList
                  tracks={recentTracks}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onTrackSelect={handleTrackSelect}
                  onTogglePlay={handleTogglePlay}
                />
              </CardContent>
            </Card>
          </div>

          {/* Listening Stats */}
          <div>
            <ListeningStats />
          </div>
        </div>

        {/* Playlists Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Your Playlists</h2>
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Create Playlist
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {playlists.map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                title={playlist.title}
                description={playlist.description}
                trackCount={playlist.trackCount}
                isLiked={playlist.isLiked}
                onPlay={() => console.log(`Playing ${playlist.title}`)}
                onToggleLike={() => console.log(`Toggle like ${playlist.title}`)}
              />
            ))}
          </div>
        </div>

        {/* Artists Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Artists You Follow</h2>
            <Button variant="outline" asChild>
              <Link href="/artists">Browse Artists</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {followedArtists.map((artist) => (
              <ArtistCard
                key={artist.id}
                name={artist.name}
                genre={artist.genre}
                followers={artist.followers}
                isFollowing={artist.isFollowing}
                onPlay={() => console.log(`Playing ${artist.name}`)}
                onToggleFollow={() => console.log(`Toggle follow ${artist.name}`)}
              />
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recommended for You
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {recentTracks.slice(0, 3).map((track) => (
                <div key={track.id} className="group cursor-pointer" onClick={() => handleTrackSelect(track)}>
                  <div className="aspect-square bg-gradient-to-br from-accent to-primary rounded-lg mb-3 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="h-6 w-6 text-white ml-1" />
                      </div>
                    </div>
                  </div>
                  <h3 className="font-medium truncate">{track.title}</h3>
                  <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                  <Badge variant="secondary" className="text-xs mt-1">
                    New Release
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Music Player */}
      <MusicPlayer track={currentTrack} playlist={recentTracks} onTrackChange={setCurrentTrack} />
    </div>
  )
}