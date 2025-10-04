"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Upload, Music, ImageIcon, X, CheckCircle } from "lucide-react"
import { useDropzone } from "react-dropzone"
import { supabase } from "@/lib/supabaseClient"

interface UploadMusicProps {
  onUploadComplete?: (track: any) => void
}

export function UploadMusic({ onUploadComplete }: UploadMusicProps) {
  const [uploadStep, setUploadStep] = useState<"select" | "details" | "uploading" | "complete">("select")
  const [uploadProgress, setUploadProgress] = useState(0)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [audioDuration, setAudioDuration] = useState(0)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [trackDetails, setTrackDetails] = useState({
    title: "",
    description: "",
    genre: "",
    tags: "",
  })

  const onAudioDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file && file.type.startsWith("audio/")) {
      setAudioFile(file)
      setTrackDetails((prev) => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, "") }))

      // Calculate audio duration
      const audio = new Audio()
      audio.src = URL.createObjectURL(file)
      audio.onloadedmetadata = () => {
        setAudioDuration(Math.round(audio.duration))
        URL.revokeObjectURL(audio.src) // Clean up object URL
      }

      setUploadStep("details")
    }
  }, [])

  const onCoverDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file && file.type.startsWith("image/")) {
      setCoverFile(file)
    }
  }, [])

  const {
    getRootProps: getAudioRootProps,
    getInputProps: getAudioInputProps,
    isDragActive: isAudioDragActive,
  } = useDropzone({
    onDrop: onAudioDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".flac", ".m4a"],
    },
    multiple: false,
  })

  const {
    getRootProps: getCoverRootProps,
    getInputProps: getCoverInputProps,
    isDragActive: isCoverDragActive,
  } = useDropzone({
    onDrop: onCoverDrop,
    accept: {
      "image/*": [".jpg", ".jpeg", ".png", ".webp"],
    },
    multiple: false,
  })

  const resetToDetails = () => {
    setUploadStep("details")
    setUploadProgress(0)
  }

  const handleUpload = async () => {
    if (!audioFile) return

    setUploadStep("uploading")
    setUploadProgress(10)

    try {
      // Get current session instead of just the user
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      
      if (sessionError) {
        console.error("Session error:", sessionError)
        alert("Authentication error. Please sign in again.")
        resetToDetails()
        return
      }

      const user = sessionData.session?.user
      if (!user) {
        alert("Please sign in to upload music")
        resetToDetails()
        return
      }

      console.log("Authenticated user for upload:", user)
      setUploadProgress(20)

      // Upload audio file
      const audioPath = `audio/${user.id}/${Date.now()}-${audioFile.name}`
      const { data: audioUpload, error: audioErr } = await supabase.storage
        .from("muzeek") // changed from "muzeek" to "muzeek"
        .upload(audioPath, audioFile)
      
      if (audioErr) {
        console.log("Audio upload error:", audioErr)
        alert(`Audio upload failed: ${audioErr.message}`)
        resetToDetails()
        return
      }

      setUploadProgress(50)

      const { data: audioPublic } = supabase.storage.from("muzeek").getPublicUrl(audioUpload.path) // changed

      let coverPublicUrl: string | undefined
      if (coverFile) {
        setUploadProgress(60)
        const coverPath = `covers/${user.id}/${Date.now()}-${coverFile.name}`
        const { data: coverUpload, error: coverErr } = await supabase.storage
          .from("muzeek") 
          .upload(coverPath, coverFile)
        
        if (coverErr) {
          console.error("Cover upload error:", coverErr)
          // Continue without cover if cover upload fails
        } else if (coverUpload) {
          const { data: coverPublic } = supabase.storage.from("muzeek").getPublicUrl(coverUpload.path) // changed
          coverPublicUrl = coverPublic.publicUrl
        }
      }

      setUploadProgress(80)

      // Insert track record
      const { data: inserted, error: insertErr } = await supabase
        .from("tracks")
        .insert({
          artist_id: user.id,
          title: trackDetails.title,
          description: trackDetails.description,
          genre: trackDetails.genre,
          audio_url: audioPublic.publicUrl,
          cover_url: coverPublicUrl,
          duration_seconds: audioDuration,
        })
        .select()
        .single()

      if (insertErr) {
        console.error("Database insert error:", insertErr)
        alert(`Failed to save track: ${insertErr.message}`)
        resetToDetails()
        return
      }

      setUploadProgress(100)
      setUploadStep("complete")
      onUploadComplete?.({ ...inserted, artist: { display_name: user.email || "" } })

    } catch (error) {
      console.error("Upload error:", error)
      alert("An unexpected error occurred during upload")
      resetToDetails()
    }
  }

  const resetUpload = () => {
    setUploadStep("select")
    setUploadProgress(0)
    setAudioDuration(0)
    setAudioFile(null)
    setCoverFile(null)
    setTrackDetails({ title: "", description: "", genre: "", tags: "" })
  }

  if (uploadStep === "select") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Upload Your Music</CardTitle>
          <CardDescription>Share your tracks with the world</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getAudioRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isAudioDragActive ? "border-accent bg-accent/10" : "border-muted-foreground/25 hover:border-accent"
            }`}
          >
            <input {...getAudioInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Drop your audio file here</h3>
            <p className="text-muted-foreground mb-4">or click to browse your files</p>
            <p className="text-sm text-muted-foreground">Supports MP3, WAV, FLAC, M4A files up to 100MB</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (uploadStep === "details") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Track Details</CardTitle>
          <CardDescription>Add information about your track</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Audio File Info */}
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <Music className="h-8 w-8 text-accent" />
            <div className="flex-1">
              <div className="font-medium">{audioFile?.name}</div>
              <div className="text-sm text-muted-foreground">
                {audioFile && (audioFile.size / (1024 * 1024)).toFixed(2)} MB
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setAudioFile(null)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Cover Art Upload */}
          <div className="space-y-2">
            <Label>Cover Art (Optional)</Label>
            {coverFile ? (
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <div className="w-12 h-12 rounded-md overflow-hidden">
                  <img
                    src={URL.createObjectURL(coverFile) || "/placeholder.svg"}
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="font-medium">{coverFile.name}</div>
                  <div className="text-sm text-muted-foreground">{(coverFile.size / (1024 * 1024)).toFixed(2)} MB</div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setCoverFile(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div
                {...getCoverRootProps()}
                className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                  isCoverDragActive ? "border-accent bg-accent/10" : "border-muted-foreground/25 hover:border-accent"
                }`}
              >
                <input {...getCoverInputProps()} />
                <ImageIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Drop cover art here or click to browse</p>
              </div>
            )}
          </div>

          {/* Track Details Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Track Title *</Label>
              <Input
                id="title"
                value={trackDetails.title}
                onChange={(e) => setTrackDetails((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Enter track title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={trackDetails.description}
                onChange={(e) => setTrackDetails((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Tell listeners about your track..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="genre">Genre</Label>
                <Input
                  id="genre"
                  value={trackDetails.genre}
                  onChange={(e) => setTrackDetails((prev) => ({ ...prev, genre: e.target.value }))}
                  placeholder="e.g. Pop, Rock, Hip-Hop"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={trackDetails.tags}
                  onChange={(e) => setTrackDetails((prev) => ({ ...prev, tags: e.target.value }))}
                  placeholder="tag1, tag2, tag3"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={resetUpload}
            >
              Back
            </Button>
            <Button onClick={handleUpload} disabled={!trackDetails.title.trim()}>
              Upload Track
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (uploadStep === "uploading") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Uploading Your Track</CardTitle>
          <CardDescription>Please wait while we process your upload</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading {trackDetails.title}</span>
              <span>{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} />
          </div>

          <div className="text-center text-muted-foreground">
            <Music className="h-12 w-12 mx-auto mb-2 animate-pulse" />
            <p>Processing audio file and generating waveform...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (uploadStep === "complete") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-green-500" />
            Upload Complete!
          </CardTitle>
          <CardDescription>Your track has been successfully uploaded</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <h3 className="text-lg font-medium mb-2">{trackDetails.title}</h3>
            <p className="text-muted-foreground">Your track is now live and ready to be discovered by listeners!</p>
          </div>

          <div className="flex gap-3">
            <Button onClick={resetUpload} variant="outline" className="flex-1 bg-transparent">
              Upload Another
            </Button>
            <Button className="flex-1">View Track</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return null
}