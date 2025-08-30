"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { UploadMusic } from "@/components/upload-music"
import { TrackList } from "@/components/track-list"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Music } from "lucide-react"

export default function UploadPage() {
  const [showUpload, setShowUpload] = useState(false)
  const [uploadedTracks, setUploadedTracks] = useState<any[]>([])

  const handleUploadComplete = (track: any) => {
    setUploadedTracks((prev) => [track, ...prev])
    setShowUpload(false)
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

        {/* Uploaded Tracks */}
        {uploadedTracks.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Your Uploaded Tracks ({uploadedTracks.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <TrackList tracks={uploadedTracks} onTrackSelect={() => {}} onTogglePlay={() => {}} showArtist={false} />
            </CardContent>
          </Card>
        ) : (
          !showUpload && (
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
