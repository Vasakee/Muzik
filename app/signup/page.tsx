"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useSearchParams, useRouter  } from "next/navigation"
import { useAccount, useConnect } from "wagmi" // For wallet address
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Music, Headphones, Mail, Lock, User, Wallet } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"

type SignupStep = "form" | "wallet" | "success"

export default function SignUpPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { address, isConnected } = useAccount()
  const { connect, connectors } = useConnect()
  
  const [currentStep, setCurrentStep] = useState<SignupStep>("form")
  const [userType, setUserType] = useState<"artist" | "listener">("listener")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [error, setError] = useState<string | null>(null)
  const [authUser, setAuthUser] = useState<any>(null)

  useEffect(() => {
    const type = searchParams.get("type")
    if (type === "artist" || type === "listener") {
      setUserType(type)
    }
  }, [searchParams])

  // Handle wallet connection after successful signup
  useEffect(() => {
    if (currentStep === "wallet" && isConnected && address && authUser) {
      handleWalletConnected()
    }
  }, [isConnected, address, currentStep, authUser])

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: { display_name: formData.name, user_type: userType },
          emailRedirectTo: undefined, // Prevent email confirmation redirect
        },
      })

      if (authError) {
        setError(authError.message)
        return
      }

      if (data.user) {
        // Check if email confirmation is required
        if (!data.session) {
          // Email confirmation required - show message and redirect to login
          setError("Please check your email and confirm your account, then sign in to continue.")
          setTimeout(() => {
            router.push('/login')
          }, 3000)
          return
        }

        // Session is available immediately (no email confirmation required)
        setAuthUser(data.user)
        setCurrentStep("wallet")
      }
    } catch (err) {
      setError("An error occurred during signup")
      console.error(err)
    }
  }

  const handleWalletConnected = async () => {
    if (!authUser || !address) return

    try {
      console.log("Authenticated user:", authUser)
      console.log("Wallet address:", address)

      // Create or update profile with wallet address
      const { data, error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: authUser.id,
          wallet_address: address,
          user_type: userType,
          display_name: formData.name,
        }, {
          onConflict: 'id'
        })

      console.log("Profile upsert result:", data)

      if (profileError) {
        console.error("Profile error details:", profileError)
        throw profileError
      }

      setCurrentStep("success")
    } catch (err: any) {
      setError(`Profile creation failed: ${err.message}`)
      console.error("Profile creation error:", err)
    }
  }

  const renderFormStep = () => (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Join Muzeek</CardTitle>
        <CardDescription>Create your account and start your musical journey</CardDescription>
      </CardHeader>
      <CardContent>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={handleFormSubmit} className="space-y-6">
          {/* User Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">I want to join as:</Label>
            <RadioGroup
              value={userType}
              onValueChange={(value) => setUserType(value as "artist" | "listener")}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem value="listener" id="listener" className="peer sr-only" />
                <Label
                  htmlFor="listener"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <Headphones className="mb-3 h-6 w-6" />
                  Listener
                </Label>
              </div>
              <div>
                <RadioGroupItem value="artist" id="artist" className="peer sr-only" />
                <Label
                  htmlFor="artist"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <Music className="mb-3 h-6 w-6" />
                  Artist
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  className="pl-10"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  className="pl-10"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  className="pl-10"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  className="pl-10"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full">
            Create Account
          </Button>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )

  const renderWalletStep = () => (
    <Card>
      <CardHeader className="text-center">
        <Wallet className="mx-auto h-12 w-12 mb-4 text-primary" />
        <CardTitle className="text-2xl">Connect Your Wallet</CardTitle>
        <CardDescription>
          Almost there! Connect your wallet to complete your Muzeek account setup.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Your wallet will be linked to your account for {userType === "artist" ? "receiving payments" : "managing subscriptions"}.
          </p>
        </div>

        {!isConnected ? (
          <div className="space-y-3">
            {connectors.map((connector) => (
              <Button
                key={connector.uid}
                onClick={() => connect({ connector })}
                variant="outline"
                className="w-full"
                disabled={connector.name === "WalletConnect"}
              >
                Connect {connector.name}
              </Button>
            ))}
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm text-green-600 mb-2">✓ Wallet Connected</p>
            <p className="text-xs text-muted-foreground break-all">
              {address}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Completing account setup...
            </p>
          </div>
        )}

        <div className="text-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentStep("form")}
          >
            ← Back to form
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  const renderSuccessStep = () => (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto h-12 w-12 mb-4 bg-green-100 rounded-full flex items-center justify-center">
          <span className="text-green-600 text-2xl">✓</span>
        </div>
        <CardTitle className="text-2xl text-green-600">Welcome to Muzeek!</CardTitle>
        <CardDescription>
          Your account has been created successfully and your wallet is connected.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="space-y-2">
          <p className="font-medium">{formData.name}</p>
          <p className="text-sm text-muted-foreground">{formData.email}</p>
          <p className="text-sm text-muted-foreground">
            Account type: <span className="capitalize font-medium">{userType}</span>
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-green-600 mb-4">
            🎉 Welcome to Muzeek! Your account has been created successfully.
          </p>
          <p className="text-sm text-muted-foreground">
            You'll be redirected to your {userType === "artist" ? "artist" : "listener"} dashboard in a moment...
          </p>
        </div>

        <div className="space-y-3">
          <Button 
            onClick={() => {
              if (userType === "artist") {
                router.push("/artist/dashboard")
              } else {
                router.push("/listener/dashboard")
              }
            }}
            className="w-full"
          >
            Go to {userType === "artist" ? "Artist" : "Listener"} Dashboard →
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => router.push("/")}
          >
            Explore Platform
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="py-12 px-4">
        <div className="max-w-md mx-auto">
          {/* Progress indicator */}
          <div className="mb-8">
            <div className="flex justify-center space-x-4 mb-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === "form" ? "bg-primary text-white" : 
                (currentStep === "wallet" || currentStep === "success") ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
              }`}>
                1
              </div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === "wallet" ? "bg-primary text-white" : 
                currentStep === "success" ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
              }`}>
                2
              </div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === "success" ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
              }`}>
                3
              </div>
            </div>
            <div className="flex justify-center space-x-4 text-xs text-muted-foreground">
              <span className={currentStep === "form" ? "text-primary font-medium" : ""}>Account</span>
              <span className={currentStep === "wallet" ? "text-primary font-medium" : ""}>Wallet</span>
              <span className={currentStep === "success" ? "text-green-600 font-medium" : ""}>Complete</span>
            </div>
          </div>

          {/* Render current step */}
          {currentStep === "form" && renderFormStep()}
          {currentStep === "wallet" && renderWalletStep()}
          {currentStep === "success" && renderSuccessStep()}
        </div>
      </div>
    </div>
  )
}