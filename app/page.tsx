import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Music, Users, Wallet, Headphones, Upload, TrendingUp } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="py-20 px-4 text-center bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
            Welcome to Muzeek
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            The next-generation music streaming platform where artists and listeners connect through Web3 technology
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/signup">Get Started</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/discover">Explore Music</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Choose Your Experience</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* For Artists */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <Upload className="h-8 w-8 text-accent" />
                  <CardTitle className="text-2xl">For Artists</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Upload your music, connect with fans, and earn from your streams
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Music className="h-5 w-5 text-primary" />
                  <span>Upload unlimited tracks</span>
                </div>
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>Real-time analytics</span>
                </div>
                <div className="flex items-center gap-3">
                  <Wallet className="h-5 w-5 text-primary" />
                  <span>Direct wallet withdrawals</span>
                </div>
                <Button className="w-full mt-6" asChild>
                  <Link href="/signup?type=artist">Join as Artist</Link>
                </Button>
              </CardContent>
            </Card>

            {/* For Listeners */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <Headphones className="h-8 w-8 text-accent" />
                  <CardTitle className="text-2xl">For Listeners</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Discover new music, support artists, and manage subscriptions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Music className="h-5 w-5 text-primary" />
                  <span>Unlimited streaming</span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <span>Connect with artists</span>
                </div>
                <div className="flex items-center gap-3">
                  <Wallet className="h-5 w-5 text-primary" />
                  <span>Easy subscription management</span>
                </div>
                <Button className="w-full mt-6" asChild>
                  <Link href="/signup?type=listener">Join as Listener</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 px-4 bg-muted/20">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Music className="h-6 w-6 text-accent" />
            <span className="text-xl font-bold">Muzeek</span>
          </div>
          <p className="text-muted-foreground">Connecting artists and listeners through the power of Web3</p>
        </div>
      </footer>
    </div>
  )
}
