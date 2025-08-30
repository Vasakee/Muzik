"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { PricingCard } from "@/components/pricing-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Music, Users, Headphones, TrendingUp, Shield } from "lucide-react"

const listenerPlans = [
  {
    title: "Free",
    price: 0,
    period: "month" as const,
    description: "Get started with basic music streaming",
    features: [
      "Limited streaming (10 hours/month)",
      "Standard audio quality",
      "Ads between tracks",
      "Basic playlists",
      "Mobile app access",
    ],
  },
  {
    title: "Premium",
    price: 9.99,
    period: "month" as const,
    description: "Unlimited music streaming experience",
    features: [
      "Unlimited streaming",
      "High-quality audio (320kbps)",
      "Ad-free listening",
      "Unlimited playlists",
      "Offline downloads",
      "Skip unlimited tracks",
      "Connect with artists",
    ],
    isPopular: true,
  },
  {
    title: "Premium Family",
    price: 14.99,
    period: "month" as const,
    description: "Premium for up to 6 family members",
    features: [
      "Everything in Premium",
      "6 individual accounts",
      "Family playlist sharing",
      "Parental controls",
      "Individual recommendations",
      "Separate listening history",
    ],
  },
]

const artistPlans = [
  {
    title: "Starter",
    price: 0,
    period: "month" as const,
    description: "Perfect for new artists getting started",
    features: [
      "Upload up to 5 tracks",
      "Basic analytics",
      "Standard audio quality",
      "Community support",
      "Basic profile customization",
    ],
  },
  {
    title: "Pro",
    price: 19.99,
    period: "month" as const,
    description: "Advanced tools for growing artists",
    features: [
      "Unlimited track uploads",
      "Advanced analytics & insights",
      "High-quality audio (lossless)",
      "Priority support",
      "Custom profile themes",
      "Fan engagement tools",
      "Revenue optimization",
    ],
    isPopular: true,
  },
  {
    title: "Label",
    price: 49.99,
    period: "month" as const,
    description: "Complete solution for labels and agencies",
    features: [
      "Everything in Pro",
      "Multi-artist management",
      "White-label options",
      "Advanced revenue sharing",
      "API access",
      "Dedicated account manager",
      "Custom integrations",
    ],
  },
]

export default function PricingPage() {
  const [userType, setUserType] = useState<"listener" | "artist">("listener")
  const [billingPeriod, setBillingPeriod] = useState<"month" | "year">("month")

  const currentPlans = userType === "listener" ? listenerPlans : artistPlans

  const adjustedPlans = currentPlans.map((plan) => ({
    ...plan,
    price: billingPeriod === "year" && plan.price > 0 ? Math.round(plan.price * 10) : plan.price,
    period: billingPeriod,
  }))

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Unlock the full potential of music streaming and creation
          </p>

          {/* User Type Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <Button
              variant={userType === "listener" ? "default" : "outline"}
              onClick={() => setUserType("listener")}
              className="flex items-center gap-2"
            >
              <Headphones className="h-4 w-4" />
              For Listeners
            </Button>
            <Button
              variant={userType === "artist" ? "default" : "outline"}
              onClick={() => setUserType("artist")}
              className="flex items-center gap-2"
            >
              <Music className="h-4 w-4" />
              For Artists
            </Button>
          </div>

          {/* Billing Period Toggle */}
          <div className="flex items-center justify-center gap-4">
            <Label htmlFor="billing-toggle">Monthly</Label>
            <Switch
              id="billing-toggle"
              checked={billingPeriod === "year"}
              onCheckedChange={(checked) => setBillingPeriod(checked ? "year" : "month")}
            />
            <Label htmlFor="billing-toggle" className="flex items-center gap-2">
              Yearly
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                Save 20%
              </Badge>
            </Label>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {adjustedPlans.map((plan) => (
            <PricingCard
              key={plan.title}
              title={plan.title}
              price={plan.price}
              period={plan.period}
              description={plan.description}
              features={plan.features}
              isPopular={plan.isPopular}
              userType={userType}
              onSelect={() => console.log(`Selected ${plan.title}`)}
            />
          ))}
        </div>

        {/* Features Comparison */}
        <Card className="mb-16">
          <CardHeader className="text-center">
            <CardTitle>Why Choose Muzeek?</CardTitle>
            <CardDescription>Built for the future of music streaming and creation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                  <Shield className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">Web3 Powered</h3>
                <p className="text-muted-foreground">
                  Secure wallet integration and transparent payments using blockchain technology
                </p>
              </div>

              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Fair Revenue</h3>
                <p className="text-muted-foreground">
                  Artists keep more of their earnings with our transparent revenue sharing model
                </p>
              </div>

              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto">
                  <Users className="h-8 w-8 text-green-500" />
                </div>
                <h3 className="text-xl font-semibold">Community First</h3>
                <p className="text-muted-foreground">
                  Connect artists and listeners in meaningful ways beyond just streaming
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Can I change my plan anytime?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Yes! You can upgrade, downgrade, or cancel your subscription at any time. Changes take effect at your
                  next billing cycle.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How do artist payouts work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Artists earn from streams and can withdraw earnings directly to their connected wallet. Payouts are
                  processed weekly with transparent reporting.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Is my wallet information secure?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Absolutely. We use industry-standard encryption and never store your private keys. Your wallet
                  connection is secure and you maintain full control.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">What payment methods do you accept?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  We accept payments through connected wallets (ETH, USDC) and traditional payment methods like credit
                  cards for your convenience.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
