"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Music, User } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

type ArtistProfile = {
  id: string
  display_name: string | null
  wallet_address: string | null
}

export default function ArtistsPage() {
  const [artists, setArtists] = useState<ArtistProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchArtists = async () => {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name, wallet_address")
        .eq("user_type", "artist")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching artists:", error)
      } else if (data) {
        setArtists(data)
      }
      setIsLoading(false)
    }

    fetchArtists()
  }, [])

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Meet the Artists</h1>
          <p className="text-muted-foreground">Discover the creators behind the music on Muzeek</p>
        </div>

        {isLoading ? (
          <div className="text-center py-20">
            <Loader2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-spin" />
            <h3 className="text-lg font-medium">Loading Artists...</h3>
          </div>
        ) : artists.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {artists.map((artist) => (
              <Card key={artist.id} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-accent to-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                    <User className="h-12 w-12 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold truncate">{artist.display_name || "Unnamed Artist"}</h3>
                  <p className="text-sm text-muted-foreground truncate mb-4">
                    {artist.wallet_address
                      ? `${artist.wallet_address.slice(0, 6)}...${artist.wallet_address.slice(-4)}`
                      : ""}
                  </p>
                  <Button asChild variant="outline" size="sm">
                    {/* This link is a placeholder for a future artist profile page */}
                    <Link href={`/artists/${artist.id}`}>View Profile</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Music className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium">No Artists Found</h3>
            <p className="text-muted-foreground">Check back later to discover new creators.</p>
          </div>
        )}
      </div>
    </div>
  )
}