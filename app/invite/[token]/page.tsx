"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, Lock, User, CheckCircle2, Loader2, Chrome, Github, Linkedin, Facebook } from "lucide-react"
import { useParams } from "next/navigation"

export default function AcceptInvitePage() {
  const params = useParams()
  const [loading, setLoading] = useState(true)
  const [inviteData, setInviteData] = useState<{
    email: string
    workspaceName: string
    role: string
    inviterName: string
  } | null>(null)
  const [userExists, setUserExists] = useState(false)
  const [step, setStep] = useState<"loading" | "signup" | "signin" | "success">("loading")

  // Form state
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    // Simulate fetching invite data
    setTimeout(() => {
      // Mock: Check if user exists based on invite email
      const mockInviteData = {
        email: "newuser@example.com",
        workspaceName: "Acme Inc",
        role: "Member",
        inviterName: "John Doe",
      }

      setInviteData(mockInviteData)

      // Check if user already exists (mock)
      const exists = false // Change to true to simulate existing user
      setUserExists(exists)
      setStep(exists ? "signin" : "signup")
      setLoading(false)
    }, 1000)
  }, [params.token])

  const handleAccept = async () => {
    setIsProcessing(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setStep("success")
    setIsProcessing(false)

    // Redirect to workspace after 2 seconds
    setTimeout(() => {
      window.location.href = "/"
    }, 2000)
  }

  const handleSocialAuth = (provider: string) => {
    console.log(`[v0] Social auth with ${provider}`)
    // Social auth would happen here
    handleAccept()
  }

  if (step === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading invitation...</p>
        </div>
      </div>
    )
  }

  if (step === "success") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-2xl p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-semibold mb-2">Welcome to {inviteData?.workspaceName}!</h1>
            <p className="text-muted-foreground mb-6">
              You have been added as a {inviteData?.role}. Redirecting you to the workspace...
            </p>
            <Loader2 className="w-6 h-6 text-primary animate-spin mx-auto" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-primary/10 to-accent/10 border-b border-border p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mx-auto mb-3">
              <div className="w-6 h-6 border-2 border-primary-foreground rounded" />
            </div>
            <h1 className="text-xl font-semibold mb-1">You've been invited to join {inviteData?.workspaceName}</h1>
            <p className="text-sm text-muted-foreground">
              {inviteData?.inviterName} invited you to join as a {inviteData?.role}
            </p>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Email Display */}
            <div className="mb-6 p-3 bg-muted/50 rounded-lg border border-border">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">{inviteData?.email}</span>
              </div>
            </div>

            {userExists ? (
              <>
                <h2 className="text-lg font-semibold mb-4">Sign in to continue</h2>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Button onClick={handleAccept} className="w-full" disabled={!password || isProcessing}>
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign in and join workspace"
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold mb-1">Complete your profile</h2>
                <p className="text-sm text-muted-foreground mb-6">Quick setup to get you started</p>

                {/* Social Auth Buttons */}
                <div className="space-y-3 mb-6">
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={() => handleSocialAuth("google")} className="w-full">
                      <Chrome className="w-4 h-4 mr-2" />
                      Google
                    </Button>
                    <Button variant="outline" onClick={() => handleSocialAuth("github")} className="w-full">
                      <Github className="w-4 h-4 mr-2" />
                      GitHub
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={() => handleSocialAuth("linkedin")} className="w-full">
                      <Linkedin className="w-4 h-4 mr-2" />
                      LinkedIn
                    </Button>
                    <Button variant="outline" onClick={() => handleSocialAuth("facebook")} className="w-full">
                      <Facebook className="w-4 h-4 mr-2" />
                      Facebook
                    </Button>
                  </div>
                </div>

                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or with email</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Create Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Choose a secure password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Button onClick={handleAccept} className="w-full" disabled={!name || !password || isProcessing}>
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Accept invite and join"
                    )}
                  </Button>
                </div>
              </>
            )}

            <p className="text-xs text-muted-foreground text-center mt-6">
              By joining, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
