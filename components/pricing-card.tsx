"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Star } from "lucide-react"

interface PricingCardProps {
  title: string
  price: number
  period: "month" | "year"
  description: string
  features: string[]
  isPopular?: boolean
  isCurrentPlan?: boolean
  onSelect?: () => void
  userType: "listener" | "artist"
}

export function PricingCard({
  title,
  price,
  period,
  description,
  features,
  isPopular = false,
  isCurrentPlan = false,
  onSelect,
  userType,
}: PricingCardProps) {
  const formatPrice = (amount: number) => {
    if (amount === 0) return "Free"
    return `$${amount}`
  }

  return (
    <Card className={`relative ${isPopular ? "border-accent shadow-lg scale-105" : ""}`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-accent text-accent-foreground">
            <Star className="h-3 w-3 mr-1" />
            Most Popular
          </Badge>
        </div>
      )}

      <CardHeader className="text-center">
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <div className="mt-4">
          <span className="text-4xl font-bold">{formatPrice(price)}</span>
          {price > 0 && <span className="text-muted-foreground">/{period}</span>}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-3">
              <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>

        <Button
          onClick={onSelect}
          className="w-full"
          variant={isCurrentPlan ? "outline" : isPopular ? "default" : "outline"}
          disabled={isCurrentPlan}
        >
          {isCurrentPlan ? "Current Plan" : `Choose ${title}`}
        </Button>
      </CardContent>
    </Card>
  )
}
