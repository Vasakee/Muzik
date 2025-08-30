"use client"

import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wallet, CheckCircle } from "lucide-react"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount } from "wagmi"

interface WalletConnectProps {
  userType: "artist" | "listener"
  onConnect?: (walletAddress: string) => void
}

export function WalletConnect({ userType, onConnect }: WalletConnectProps) {
  const { address, isConnected } = useAccount()

  const connectionLabel = useMemo(
    () => (userType === "artist" ? "Ready to receive and withdraw earnings" : "Ready to subscribe and pay"),
    [userType]
  )

  if (isConnected && address) {
    onConnect?.(address)
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Wallet Connected
          </CardTitle>
          <CardDescription>{connectionLabel}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg"> 
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              <span className="font-mono text-sm">{address}</span>
            </div>
            <Badge variant="outline">Ethereum</Badge>
          </div>
          <ConnectButton showBalance accountStatus="address" chainStatus="icon" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Connect Your Wallet
        </CardTitle>
        <CardDescription>
          {userType === "artist"
            ? "Connect your wallet to receive payments from streams and withdraw earnings"
            : "Connect your wallet to manage your subscription and make payments"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ConnectButton showBalance accountStatus={{ smallScreen: "avatar", largeScreen: "full" }} />
      </CardContent>
    </Card>
  )
}
