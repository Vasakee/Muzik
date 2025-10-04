"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { UploadMusic } from "@/components/upload-music"
import { TrackList } from "@/components/track-list"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Music, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export default function UploadPage() {
  const router = useRouter()
  const [showUpload, setShowUpload] = useState(false)
  const [uploadedTracks, setUploadedTracks] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    const fetchUserTracks = async () => {
      // First, check if the user is an artist
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !session?.user) {
        router.push("/login")
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("user_type")
        .eq("id", session.user.id)
        .single()

      if (profileError || profile?.user_type !== "artist") {
        router.push("/") // Redirect non-artists to the homepage
        return
      }

      setIsAuthorized(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: tracks, error } = await supabase
          .from("tracks")
          .select("*, artist:profiles(display_name)")
          .eq("artist_id", user.id)
          .order("created_at", { ascending: false })

        if (tracks) {
          setUploadedTracks(tracks)
        }
      }
      setIsLoading(false)
    }

    fetchUserTracks()
  }, [router])

  const handleUploadComplete = (track: any) => {
    setUploadedTracks((prev) => [track, ...prev])
    setShowUpload(false)
  }

  // Render nothing or a loading indicator until authorization check is complete
  if (!isAuthorized) {
    return null // Or a loading spinner
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Upload Music</h1>
            <p className="text-muted-foreground">Share your tracks with the world</p>
          </div>
          {!showUpload && (
            <Button onClick={() => setShowUpload(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Upload Track
            </Button>
          )}
        </div>

        {/* Upload Component */}
        {showUpload && (
          <div className="mb-8">
            <UploadMusic onUploadComplete={handleUploadComplete} />
            <div className="mt-4">
              <Button variant="outline" onClick={() => setShowUpload(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <Card>
            <CardContent className="py-12 text-center">
              <Loader2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-spin" />
              <h3 className="text-lg font-medium mb-2">Loading Your Tracks...</h3>
              <p className="text-muted-foreground">
                Please wait while we fetch your uploaded music.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Uploaded Tracks */}
        {!isLoading && uploadedTracks.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Your Uploaded Tracks ({uploadedTracks.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <TrackList tracks={uploadedTracks} onTrackSelect={() => {}} onTogglePlay={() => {}} showArtist={false} />
            </CardContent>
          </Card>
        ) : (
          !isLoading && !showUpload && (
            <Card>
              <CardContent className="py-12 text-center">
                <Music className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No tracks uploaded yet</h3>
                <p className="text-muted-foreground mb-6">Start sharing your music with the world</p>
                <Button onClick={() => setShowUpload(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Your First Track
                </Button>
              </CardContent>
            </Card>
          )
        )}
      </div>
    </div>
  )
}
