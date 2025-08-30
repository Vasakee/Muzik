"use client"

import { Navbar } from "@/components/navbar"
import { StatsCard } from "@/components/stats-card"
import { AnalyticsChart } from "@/components/analytics-chart"
import { RecentActivity } from "@/components/recent-activity"
import { TrackList } from "@/components/track-list"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Users, DollarSign, TrendingUp, Upload, Settings, Eye } from "lucide-react"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import Link from "next/link"

// Mock data for artist tracks
const artistTracks = [
  {
    id: "1",
    title: "Midnight Dreams",
    artist: "Your Artist Name",
    duration: 245,
    audioUrl: "/placeholder.mp3",
    plays: 125000,
    uploadedAt: "2024-01-15",
  },
  {
    id: "2",
    title: "Electric Pulse",
    artist: "Your Artist Name",
    duration: 198,
    audioUrl: "/placeholder.mp3",
    plays: 89000,
    uploadedAt: "2024-01-14",
  },
  {
    id: "3",
    title: "Ocean Breeze",
    artist: "Your Artist Name",
    duration: 267,
    audioUrl: "/placeholder.mp3",
    plays: 156000,
    uploadedAt: "2024-01-13",
  },
]

export default function ArtistDashboard() {
  const [totalPlays, setTotalPlays] = useState(0)
  const [monthlyRevenueUsd, setMonthlyRevenueUsd] = useState(0)

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData.user?.id
      if (!userId) return

      // Plays across all tracks
      const { data: tracks } = await supabase
        .from("tracks")
        .select("id")
        .eq("artist_id", userId)
      const trackIds = (tracks || []).map((t: any) => t.id)
      if (trackIds.length) {
        const { data: streams } = await supabase
          .from("streams")
          .select("id")
          .in("track_id", trackIds)
        setTotalPlays((streams || []).length)
      }

      // Monthly revenue (approx): sum artist_earnings for current month, convert to USD if configured
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)
      const { data: earningsRows } = await supabase
        .from("artist_earnings")
        .select("amount_wei, created_at")
        .gte("created_at", startOfMonth.toISOString())
      const totalWei = (earningsRows || []).reduce((acc, row: any) => acc + BigInt(row.amount_wei || 0), BigInt(0))
      const eth = Number(totalWei) / 1e18
      const ethUsd = Number(process.env.NEXT_PUBLIC_ETH_USD || 0)
      setMonthlyRevenueUsd(ethUsd ? eth * ethUsd : 0)
    }
    load()
  }, [])

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Artist Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's how your music is performing.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/artist/profile">
                <Settings className="h-4 w-4 mr-2" />
                Profile Settings
              </Link>
            </Button>
            <Button asChild>
              <Link href="/upload">
                <Upload className="h-4 w-4 mr-2" />
                Upload Track
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard title="Total Plays" value={totalPlays.toLocaleString()} change={""} changeType="positive" icon={Play} description="Across all your tracks" />
          <StatsCard
            title="Followers"
            value="8,432"
            change="+5.2% from last month"
            changeType="positive"
            icon={Users}
            description="People following your music"
          />
          <StatsCard title="Monthly Revenue" value={`$${monthlyRevenueUsd.toFixed(2)}`} change={""} changeType="positive" icon={DollarSign} description="From streams" />
          <StatsCard
            title="Engagement Rate"
            value="7.8%"
            change="+2.1% from last month"
            changeType="positive"
            icon={TrendingUp}
            description="Likes, shares, comments"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <AnalyticsChart type="plays" title="Plays Over Time" description="Track your music's reach" />
          <AnalyticsChart type="revenue" title="Revenue Trends" description="Your earnings growth" />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Top Tracks Chart */}
          <div className="lg:col-span-2">
            <AnalyticsChart type="topTracks" title="Top Performing Tracks" description="Your most popular songs" />
          </div>

          {/* Recent Activity */}
          <div>
            <RecentActivity />
          </div>
        </div>

        {/* Track Management */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Your Tracks */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Your Tracks</CardTitle>
                  <p className="text-sm text-muted-foreground">Manage your uploaded music</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/upload">
                    <Upload className="h-4 w-4 mr-2" />
                    Add Track
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                <TrackList tracks={artistTracks} onTrackSelect={() => {}} onTogglePlay={() => {}} showArtist={false} />
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Profile */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent to-primary rounded-full" />
                  <div>
                    <div className="font-medium">Your Artist Name</div>
                    <div className="text-sm text-muted-foreground">Electronic Music Producer</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">Verified</Badge>
                  <Badge variant="outline">Pro Plan</Badge>
                </div>
                <Button variant="outline" size="sm" className="w-full bg-transparent" asChild>
                  <Link href="/artist/profile">
                    <Eye className="h-4 w-4 mr-2" />
                    View Public Profile
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/upload">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload New Track
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/artist/analytics">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    View Full Analytics
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/artist/wallet">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Manage Wallet
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                  <Link href="/artist/fans">
                    <Users className="h-4 w-4 mr-2" />
                    Connect with Fans
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
