"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { WalletConnect } from "@/components/wallet-connect"
import { WalletBalance } from "@/components/wallet-balance"
import { TransactionHistory } from "@/components/transaction-history"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, DollarSign, TrendingUp, AlertCircle } from "lucide-react"
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { SUBSCRIPTION_ADDRESS, subscriptionAbi } from "@/lib/contracts"
import { parseEther } from "viem"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"

export default function ArtistWallet() {
  const [isWalletConnected, setIsWalletConnected] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [earningsEth, setEarningsEth] = useState(0)
  const [streamsThisMonth, setStreamsThisMonth] = useState(0)
  const [usdBalance, setUsdBalance] = useState(0)

  const handleWalletConnect = (address: string) => {
    setIsWalletConnected(true)
  }

  const handleWithdraw = () => {
    setShowWithdrawModal(true)
  }

  const { data: txHash, writeContract, isPending } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash })

  const processWithdraw = async () => {
    try {
      const amount = withdrawAmount.trim() || "0"
      await writeContract({
        address: SUBSCRIPTION_ADDRESS as `0x${string}`,
        abi: subscriptionAbi as any,
        functionName: "withdrawEarnings",
        args: [parseEther(amount)],
      })
      setShowWithdrawModal(false)
      setWithdrawAmount("")
    } catch (_) {}
  }

  // Load artist-only metrics from Supabase (RLS ensures only their rows)
  useEffect(() => {
    const loadMetrics = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData.user?.id
      if (!userId) return

      // Sum artist earnings (wei) for this artist
      const { data: earningsRows } = await supabase
        .from("artist_earnings")
        .select("amount_wei")
      const totalWei = (earningsRows || []).reduce((acc, row: any) => acc + BigInt(row.amount_wei || 0), BigInt(0))
      const totalEth = Number(totalWei) / 1e18
      setEarningsEth(totalEth)

      // Get artist tracks
      const { data: tracks } = await supabase
        .from("tracks")
        .select("id")
        .eq("artist_id", userId)
      const trackIds = (tracks || []).map((t: any) => t.id)

      if (trackIds.length > 0) {
        // Streams this month across all artist tracks
        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0, 0, 0, 0)

        const { data: streams } = await supabase
          .from("streams")
          .select("id, played_at, track_id")
          .in("track_id", trackIds)
          .gte("played_at", startOfMonth.toISOString())

        setStreamsThisMonth((streams || []).length)
      } else {
        setStreamsThisMonth(0)
      }

      // Naive USD estimate (optional): read ETH price from env or set 0
      const ethUsd = Number(process.env.NEXT_PUBLIC_ETH_USD || 0)
      setUsdBalance(ethUsd ? totalEth * ethUsd : 0)
    }

    loadMetrics()
  }, [])

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/artist/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Artist Wallet</h1>
            <p className="text-muted-foreground">Manage your earnings and withdrawals</p>
          </div>
        </div>

        {!isWalletConnected ? (
          <div className="max-w-md mx-auto">
            <WalletConnect userType="artist" onConnect={handleWalletConnect} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Wallet Info */}
            <div className="space-y-6">
              <WalletConnect userType="artist" onConnect={handleWalletConnect} />

              <WalletBalance
                userType="artist"
                balance={{ usd: usdBalance, eth: earningsEth }}
                onWithdraw={handleWithdraw}
              />

              {/* Earnings Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Earnings Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">{streamsThisMonth.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Streams this month</div>
                    </div>
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">{earningsEth.toFixed(6)} ETH</div>
                      <div className="text-xs text-muted-foreground">All-time credited</div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Streams this month</span>
                      <span className="font-medium">45,678</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Avg. per stream</span>
                      <span className="font-medium">$0.0185</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Top track</span>
                      <span className="font-medium">Midnight Dreams</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Transactions */}
            <div className="lg:col-span-2">
              <TransactionHistory userType="artist" transactions={[]} />
            </div>
          </div>
        )}

        {/* Withdraw Modal */}
        {showWithdrawModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardHeader>
                <CardTitle>Withdraw Funds</CardTitle>
                <CardDescription>Transfer your earnings to your bank account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-blue-800 dark:text-blue-200">Available balance: $2,847.32</span>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Withdrawal Amount</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      className="pl-10"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Processing fee</span>
                    <span>$2.50</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Processing time</span>
                    <span>1-3 business days</span>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button onClick={processWithdraw} className="flex-1" disabled={isPending || isConfirming}>
                    {isPending || isConfirming ? "Processing..." : "Confirm Withdrawal"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowWithdrawModal(false)}
                    className="flex-1 bg-transparent"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
