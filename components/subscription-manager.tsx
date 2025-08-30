"use client"

import { useState } from "react"
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { parseEther } from "viem"
import { SUBSCRIPTION_ADDRESS, subscriptionAbi } from "@/lib/contracts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CreditCard, Calendar, AlertCircle, CheckCircle, XCircle } from "lucide-react"

interface SubscriptionManagerProps {
  userType: "listener" | "artist"
  currentPlan: {
    name: string
    price: number
    period: "month" | "year"
    status: "active" | "cancelled" | "expired"
    nextBilling?: string
    cancelledAt?: string
  }
  usage?: {
    uploads?: number
    maxUploads?: number
    streams?: number
    maxStreams?: number
  }
  onUpgrade?: () => void
  onCancel?: () => void
  onReactivate?: () => void
}

export function SubscriptionManager({
  userType,
  currentPlan,
  usage,
  onUpgrade,
  onCancel,
  onReactivate,
}: SubscriptionManagerProps) {
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const { isConnected } = useAccount()
  const monthsToBuy = 1

  const { data: txHash, writeContract, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash,
  })

  const handleCryptoPay = async () => {
    if (!isConnected) return
    const priceEth = currentPlan.price.toString()
    await writeContract({
      address: SUBSCRIPTION_ADDRESS as `0x${string}`,
      abi: subscriptionAbi as any,
      functionName: "subscribe",
      args: [BigInt(monthsToBuy)],
      value: parseEther(priceEth),
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Active
          </Badge>
        )
      case "cancelled":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Cancelled
          </Badge>
        )
      case "expired":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Current Subscription</span>
            {getStatusBadge(currentPlan.status)}
          </CardTitle>
          <CardDescription>Manage your subscription and billing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{currentPlan.name}</div>
              <div className="text-muted-foreground">
                ${currentPlan.price}/{currentPlan.period}
                {currentPlan.price === 0 && " - No payment required"}
              </div>
            </div>
            <CreditCard className="h-8 w-8 text-muted-foreground" />
          </div>

          {currentPlan.status === "active" && currentPlan.nextBilling && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Next billing date: {formatDate(currentPlan.nextBilling)}</span>
            </div>
          )}

          {currentPlan.status === "cancelled" && currentPlan.cancelledAt && (
            <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm text-yellow-800 dark:text-yellow-200">
                Subscription cancelled on {formatDate(currentPlan.cancelledAt)}. Access continues until{" "}
                {currentPlan.nextBilling && formatDate(currentPlan.nextBilling)}.
              </span>
            </div>
          )}

          <div className="flex gap-3">
            {currentPlan.status === "active" && (
              <>
                <Button onClick={onUpgrade}>Upgrade Plan</Button>
                <Button variant="outline" onClick={() => setShowCancelConfirm(true)} className="bg-transparent">
                  Cancel Subscription
                </Button>
                <Button onClick={handleCryptoPay} disabled={!isConnected || isPending || isConfirming}>
                  {isPending || isConfirming ? "Processing..." : "Pay with Crypto"}
                </Button>
              </>
            )}
            {currentPlan.status === "cancelled" && <Button onClick={onReactivate}>Reactivate Subscription</Button>}
            {currentPlan.status === "expired" && <Button onClick={onUpgrade}>Renew Subscription</Button>}
          </div>
        </CardContent>
      </Card>

      {/* Usage Stats (for artists) */}
      {userType === "artist" && usage && (
        <Card>
          <CardHeader>
            <CardTitle>Usage This Month</CardTitle>
            <CardDescription>Track your plan usage and limits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {usage.maxUploads && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Track Uploads</span>
                  <span>
                    {usage.uploads}/{usage.maxUploads}
                  </span>
                </div>
                <Progress value={(usage.uploads! / usage.maxUploads) * 100} />
              </div>
            )}

            {usage.maxStreams && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Monthly Streams</span>
                  <span>
                    {usage.streams?.toLocaleString()}/{usage.maxStreams.toLocaleString()}
                  </span>
                </div>
                <Progress value={(usage.streams! / usage.maxStreams) * 100} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Cancel Subscription</CardTitle>
              <CardDescription>Are you sure you want to cancel your subscription?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="font-medium text-red-800 dark:text-red-200">What happens next:</span>
                </div>
                <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                  <li>• You'll keep access until {currentPlan.nextBilling && formatDate(currentPlan.nextBilling)}</li>
                  <li>• No more charges will be made</li>
                  <li>• You can reactivate anytime before expiration</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button variant="destructive" onClick={onCancel} className="flex-1">
                  Yes, Cancel
                </Button>
                <Button variant="outline" onClick={() => setShowCancelConfirm(false)} className="flex-1 bg-transparent">
                  Keep Subscription
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
