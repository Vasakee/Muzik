"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, Wallet, ArrowUpRight, ArrowDownLeft } from "lucide-react"

interface WalletBalanceProps {
  userType: "artist" | "listener"
  balance: {
    usd: number
    eth: number
  }
  monthlyChange?: {
    amount: number
    percentage: number
    type: "increase" | "decrease"
  }
  onWithdraw?: () => void
  onDeposit?: () => void
}

export function WalletBalance({ userType, balance, monthlyChange, onWithdraw, onDeposit }: WalletBalanceProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatEth = (amount: number) => {
    return `${amount.toFixed(4)} ETH`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Wallet Balance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Balance */}
        <div className="text-center space-y-2">
          <div className="text-3xl font-bold">{formatCurrency(balance.usd)}</div>
          <div className="text-muted-foreground">{formatEth(balance.eth)}</div>

          {monthlyChange && (
            <div className="flex items-center justify-center gap-2">
              {monthlyChange.type === "increase" ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span
                className={`text-sm ${
                  monthlyChange.type === "increase"
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {monthlyChange.type === "increase" ? "+" : "-"}
                {formatCurrency(Math.abs(monthlyChange.amount))} ({Math.abs(monthlyChange.percentage)}%)
              </span>
              <Badge variant="secondary" className="text-xs">
                This month
              </Badge>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {userType === "artist" ? (
            <>
              <Button variant="outline" onClick={onWithdraw} className="bg-transparent">
                <ArrowUpRight className="h-4 w-4 mr-2" />
                Withdraw
              </Button>
              <Button variant="outline" className="bg-transparent">
                <DollarSign className="h-4 w-4 mr-2" />
                Earnings
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onDeposit} className="bg-transparent">
                <ArrowDownLeft className="h-4 w-4 mr-2" />
                Add Funds
              </Button>
              <Button variant="outline" className="bg-transparent">
                <DollarSign className="h-4 w-4 mr-2" />
                Payments
              </Button>
            </>
          )}
        </div>

        {/* Quick Stats */}
        <div className="pt-4 border-t space-y-3">
          {userType === "artist" ? (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">This month's earnings</span>
                <span className="font-medium">{formatCurrency(847.32)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total withdrawn</span>
                <span className="font-medium">{formatCurrency(2156.78)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pending payments</span>
                <span className="font-medium">{formatCurrency(123.45)}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Monthly subscription</span>
                <span className="font-medium">{formatCurrency(9.99)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">This month's spending</span>
                <span className="font-medium">{formatCurrency(23.47)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Next payment</span>
                <span className="font-medium">Feb 15, 2024</span>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
