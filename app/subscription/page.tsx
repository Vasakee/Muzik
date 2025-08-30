"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { SubscriptionManager } from "@/components/subscription-manager"
import { PricingCard } from "@/components/pricing-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function SubscriptionPage() {
  const [userType] = useState<"listener" | "artist">("listener") // This would come from auth context
  const [showUpgrade, setShowUpgrade] = useState(false)

  const currentPlan = {
    name: "Premium",
    price: 9.99,
    period: "month" as const,
    status: "active" as const,
    nextBilling: "2024-02-15",
  }

  const usage = {
    uploads: 8,
    maxUploads: 50,
    streams: 12500,
    maxStreams: 100000,
  }

  const upgradePlans = [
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

  const handleUpgrade = () => {
    setShowUpgrade(true)
  }

  const handleCancel = () => {
    console.log("Cancelling subscription...")
    // TODO: Implement cancellation logic
  }

  const handleReactivate = () => {
    console.log("Reactivating subscription...")
    // TODO: Implement reactivation logic
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href={userType === "artist" ? "/artist/dashboard" : "/listener/dashboard"}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Subscription Management</h1>
            <p className="text-muted-foreground">Manage your plan and billing preferences</p>
          </div>
        </div>

        {!showUpgrade ? (
          <SubscriptionManager
            userType={userType}
            currentPlan={currentPlan}
            usage={userType === "artist" ? usage : undefined}
            onUpgrade={handleUpgrade}
            onCancel={handleCancel}
            onReactivate={handleReactivate}
          />
        ) : (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Upgrade Your Plan</h2>
              <p className="text-muted-foreground">Choose a plan that fits your needs</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Plan */}
              <Card className="opacity-75">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{currentPlan.name}</span>
                    <span className="text-sm font-normal text-muted-foreground">Current</span>
                  </CardTitle>
                  <CardDescription>Your current subscription</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-4">
                    ${currentPlan.price}/{currentPlan.period}
                  </div>
                  <Button disabled className="w-full">
                    Current Plan
                  </Button>
                </CardContent>
              </Card>

              {/* Upgrade Options */}
              {upgradePlans.map((plan) => (
                <PricingCard
                  key={plan.title}
                  title={plan.title}
                  price={plan.price}
                  period={plan.period}
                  description={plan.description}
                  features={plan.features}
                  userType={userType}
                  onSelect={() => console.log(`Upgrading to ${plan.title}`)}
                />
              ))}
            </div>

            <div className="text-center">
              <Button variant="outline" onClick={() => setShowUpgrade(false)} className="bg-transparent">
                Back to Subscription Management
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
