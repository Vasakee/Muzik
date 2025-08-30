"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownLeft, Music, CreditCard, ExternalLink } from "lucide-react"

interface Transaction {
  id: string
  type: "earning" | "withdrawal" | "payment" | "subscription"
  amount: number
  description: string
  date: string
  status: "completed" | "pending" | "failed"
  txHash?: string
}

interface TransactionHistoryProps {
  userType: "artist" | "listener"
  transactions: Transaction[]
}

const mockArtistTransactions: Transaction[] = [
  {
    id: "1",
    type: "earning",
    amount: 45.67,
    description: "Stream earnings - Midnight Dreams",
    date: "2024-01-20",
    status: "completed",
    txHash: "0x1234...5678",
  },
  {
    id: "2",
    type: "withdrawal",
    amount: -200.0,
    description: "Withdrawal to bank account",
    date: "2024-01-18",
    status: "completed",
    txHash: "0x2345...6789",
  },
  {
    id: "3",
    type: "earning",
    amount: 23.45,
    description: "Stream earnings - Electric Pulse",
    date: "2024-01-15",
    status: "completed",
    txHash: "0x3456...7890",
  },
  {
    id: "4",
    type: "earning",
    amount: 67.89,
    description: "Stream earnings - Ocean Breeze",
    date: "2024-01-12",
    status: "pending",
  },
]

const mockListenerTransactions: Transaction[] = [
  {
    id: "1",
    type: "subscription",
    amount: -9.99,
    description: "Premium subscription - January",
    date: "2024-01-15",
    status: "completed",
    txHash: "0x1234...5678",
  },
  {
    id: "2",
    type: "payment",
    amount: -2.99,
    description: "Tip to Luna Eclipse",
    date: "2024-01-12",
    status: "completed",
    txHash: "0x2345...6789",
  },
  {
    id: "3",
    type: "payment",
    amount: -50.0,
    description: "Wallet top-up",
    date: "2024-01-10",
    status: "completed",
    txHash: "0x3456...7890",
  },
  {
    id: "4",
    type: "subscription",
    amount: -9.99,
    description: "Premium subscription - December",
    date: "2023-12-15",
    status: "completed",
    txHash: "0x4567...8901",
  },
]

export function TransactionHistory({ userType }: TransactionHistoryProps) {
  const transactions = userType === "artist" ? mockArtistTransactions : mockListenerTransactions

  const getTransactionIcon = (type: string, amount: number) => {
    if (amount > 0) {
      return <ArrowDownLeft className="h-4 w-4 text-green-500" />
    } else {
      return <ArrowUpRight className="h-4 w-4 text-red-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            Completed
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
            Pending
          </Badge>
        )
      case "failed":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
            Failed
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Math.abs(amount))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Transaction History</CardTitle>
        <Button variant="outline" size="sm">
          View All
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              {/* Icon */}
              <div className="flex-shrink-0">
                {transaction.type === "earning" && (
                  <Music className="h-8 w-8 p-2 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-full" />
                )}
                {transaction.type === "withdrawal" && (
                  <ArrowUpRight className="h-8 w-8 p-2 bg-blue-100 dark:bg-blue-900/20 text-blue-600 rounded-full" />
                )}
                {transaction.type === "payment" && (
                  <CreditCard className="h-8 w-8 p-2 bg-purple-100 dark:bg-purple-900/20 text-purple-600 rounded-full" />
                )}
                {transaction.type === "subscription" && (
                  <CreditCard className="h-8 w-8 p-2 bg-orange-100 dark:bg-orange-900/20 text-orange-600 rounded-full" />
                )}
              </div>

              {/* Transaction Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium truncate">{transaction.description}</span>
                  {getStatusBadge(transaction.status)}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatDate(transaction.date)}</span>
                  {transaction.txHash && (
                    <>
                      <span>•</span>
                      <Button variant="ghost" size="sm" className="h-auto p-0 text-xs">
                        <span className="font-mono">{transaction.txHash}</span>
                        <ExternalLink className="h-3 w-3 ml-1" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Amount */}
              <div className="text-right">
                <div
                  className={`font-medium ${transaction.amount > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                >
                  {transaction.amount > 0 ? "+" : ""}
                  {formatCurrency(transaction.amount)}
                </div>
                {getTransactionIcon(transaction.type, transaction.amount)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
