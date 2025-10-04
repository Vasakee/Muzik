"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { Music, Menu, X } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  type SupabaseUser = {
    id: string
    email: string | null
    user_metadata?: { [key: string]: any }
    [key: string]: any
  }
  const [user, setUser] = useState<SupabaseUser | null>(null)
    const [userType, setUserType] = useState<string | null>(null)

  useEffect(() => {
    const checkUserType = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("user_type")
          .eq("id", session.user.id)
          .single()
        setUserType(profile?.user_type || null)
      } else {
        setUserType(null)
      }
    }

    checkUserType()
    const { data: authListener } = supabase.auth.onAuthStateChange(checkUserType)
    return () => authListener.subscription.unsubscribe()
  }, [])


  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUser(
        data?.user
          ? {
              ...data.user,
              email: data.user.email ?? null,
            }
          : null
      )
    }
    getUser()
    const { data: listener } = supabase.auth.onAuthStateChange(() => getUser())
    return () => {
      listener?.subscription.unsubscribe()
    }
  }, [])

  return (
    <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Music className="h-8 w-8 text-accent animate-wave" />
            <span className="text-2xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent animate-pulse-glow">
              Muzeek
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/discover" className="text-muted-foreground hover:text-foreground transition-colors">
              Discover
            </Link>
            {userType === "artist" && (
            <Link href="/upload" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              Upload
            </Link>
          )}
            <Link href="/artists" className="text-muted-foreground hover:text-foreground transition-colors">
              Artists
            </Link>
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <ModeToggle />
            {user ? (
              <span className="text-sm text-muted-foreground">
                Welcome, {user.user_metadata?.name || user.email}!
              </span>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Sign Up</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <ModeToggle />
            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-4">
              <Link
                href="/discover"
                className="text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Discover
              </Link>
              <Link
                href="/upload"
                className="text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Upload
              </Link>
              <Link
                href="/artists"
                className="text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Artists
              </Link>
              <Link
                href="/pricing"
                className="text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Pricing
              </Link>
              <div className="flex gap-2 pt-2">
                {user ? (
                  <span className="text-sm text-muted-foreground">
                    Welcome, {user.user_metadata?.name || user.email}!
                  </span>
                ) : (
                  <>
                    <Button variant="ghost" asChild className="flex-1">
                      <Link href="/login">Login</Link>
                    </Button>
                    <Button asChild className="flex-1">
                      <Link href="/signup">Sign Up</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
