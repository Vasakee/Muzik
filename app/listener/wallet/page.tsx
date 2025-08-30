"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { WalletConnect } from "@/components/wallet-connect"
import { WalletBalance } from "@/components/wallet-balance"
import { TransactionHistory } from "@/components/transaction-history"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, DollarSign, CreditCard, Wallet, AlertCircle, CheckCircle } from "lucide-react"
import Link from "next/link"

export default function ListenerWallet() {
  const [isWalletConnected, setIsWalletConnected] = useState(false)
  const [showDepositModal, setShowDepositModal] = useState(false)
  const [depositAmount, setDepositAmount] = useState("")

  const handleWalletConnect = (address: string) => {
    setIsWalletConnected(true)
  }

  const handleDeposit = () => {
    setShowDepositModal(true)
  }

  const processDeposit = () => {
    // TODO: Process deposit
    setShowDepositModal(false)
    setDepositAmount("")
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/listener/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Listener Wallet</h1>
            <p className="text-muted-foreground">Manage your payments and subscriptions</p>
          </div>
        </div>

        {!isWalletConnected ? (
          <div className="max-w-md mx-auto">
            <WalletConnect userType="listener" onConnect={handleWalletConnect} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Wallet Info */}
            <div className="space-y-6">
              <WalletConnect userType="listener" onConnect={handleWalletConnect} />

              <WalletBalance
                userType="listener"
                balance={{ usd: 156.78, eth: 0.0687 }}
                monthlyChange={{ amount: 23.47, percentage: 17.6, type: "decrease" }}
                onDeposit={handleDeposit}
              />

              {/* Subscription Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Subscription Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Premium Plan</div>
                      <div className="text-sm text-muted-foreground">$9.99/month</div>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Active
                    </Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Next payment</span>
                      <span className="font-medium">Feb 15, 2024</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Auto-renewal</span>
                      <span className="font-medium">Enabled</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Payment method</span>
                      <span className="font-medium">Wallet</span>
                    </div>
                  </div>

                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    Manage Subscription
                  </Button>
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <Wallet className="h-8 w-8 p-2 bg-blue-100 dark:bg-blue-900/20 text-blue-600 rounded-full" />
                    <div className="flex-1">
                      <div className="font-medium">Connected Wallet</div>
                      <div className="text-sm text-muted-foreground">Primary payment method</div>
                    </div>
                    <Badge variant="secondary">Default</Badge>
                  </div>

                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    Add Payment Method
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Transactions */}
            <div className="lg:col-span-2">
              <TransactionHistory userType="listener" transactions={[]} />
            </div>
          </div>
        )}

        {/* Deposit Modal */}
        {showDepositModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardHeader>
                <CardTitle>Add Funds</CardTitle>
                <CardDescription>Top up your wallet balance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-blue-800 dark:text-blue-200">Current balance: $156.78</span>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Deposit Amount</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      className="pl-10"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setDepositAmount("25")} className="bg-transparent">
                    $25
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDepositAmount("50")} className="bg-transparent">
                    $50
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDepositAmount("100")}
                    className="bg-transparent"
                  >
                    $100
                  </Button>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Processing fee</span>
                    <span>$0.50</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Processing time</span>
                    <span>Instant</span>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button onClick={processDeposit} className="flex-1">
                    Add Funds
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowDepositModal(false)}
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
