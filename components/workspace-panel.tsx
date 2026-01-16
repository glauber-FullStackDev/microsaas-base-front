"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  X,
  Building2,
  Users,
  CreditCard,
  Zap,
  Trash2,
  Plus,
  Crown,
  Mail,
  MoreVertical,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
} from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { InviteMemberModal } from "@/components/invite-member-modal"

interface WorkspacePanelProps {
  onClose: () => void
}

type WorkspaceTab = "general" | "team" | "billing"
type InviteStatus = "pending" | "accepted" | "expired"

interface TeamMember {
  id: string
  name: string
  email: string
  avatar: string
  role: "owner" | "admin" | "member" | "viewer"
}

interface PendingInvite {
  id: string
  email: string
  role: "admin" | "member" | "viewer"
  sentDate: string
  status: InviteStatus
}

export function WorkspacePanel({ onClose }: WorkspacePanelProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("general")
  const [inviteModalOpen, setInviteModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isClosing, setIsClosing] = useState(false)

  const [teamMembers] = useState<TeamMember[]>([
    { id: "1", name: "John Doe", email: "john@example.com", avatar: "JD", role: "owner" },
    { id: "2", name: "Sarah Miller", email: "sarah@example.com", avatar: "SM", role: "admin" },
    { id: "3", name: "Mike Johnson", email: "mike@example.com", avatar: "MJ", role: "member" },
  ])

  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([
    { id: "1", email: "alex@example.com", role: "member", sentDate: "2 days ago", status: "pending" },
    { id: "2", email: "emma@example.com", role: "admin", sentDate: "1 week ago", status: "expired" },
  ])

  const resendInvite = (id: string) => {
    setPendingInvites(
      pendingInvites.map((inv) =>
        inv.id === id ? { ...inv, status: "pending" as InviteStatus, sentDate: "just now" } : inv,
      ),
    )
  }

  const cancelInvite = (id: string) => {
    setPendingInvites(pendingInvites.filter((inv) => inv.id !== id))
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "owner":
        return "bg-primary/20 text-primary"
      case "admin":
        return "bg-accent/20 text-accent"
      case "member":
        return "bg-muted text-muted-foreground"
      case "viewer":
        return "bg-chart-3/20 text-chart-3"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusIcon = (status: InviteStatus) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-amber-600" />
      case "accepted":
        return <CheckCircle2 className="w-4 h-4 text-green-600" />
      case "expired":
        return <XCircle className="w-4 h-4 text-red-600" />
    }
  }

  useEffect(() => {
    setIsLoading(true)
    const loadData = setTimeout(() => {
      setIsLoading(false)
    }, 800)
    return () => clearTimeout(loadData)
  }, [activeTab])

  const handleClose = () => {
    setIsClosing(true)
    setTimeout(() => {
      onClose()
    }, 300)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-50 ${
          isClosing ? "animate-fade-out" : "animate-fade-in"
        }`}
        onClick={handleClose}
      />

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-full md:w-[600px] bg-card border-l border-border z-50 overflow-y-auto ${
          isClosing ? "animate-slide-out-right" : "animate-slide-in-right"
        }`}
      >
        <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Workspace Settings</h2>
            <p className="text-sm text-muted-foreground mt-1">Manage your workspace, team, and subscription</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-border px-6">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab("general")}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "general"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="w-4 h-4 inline mr-2" />
              General
            </button>
            <button
              onClick={() => setActiveTab("team")}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "team"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Team
            </button>
            <button
              onClick={() => setActiveTab("billing")}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "billing"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <CreditCard className="w-4 h-4 inline mr-2" />
              Billing
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {isLoading ? (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="h-6 w-32 bg-muted animate-pulse rounded" />
                <div className="h-4 w-48 bg-muted/70 animate-pulse rounded" />
              </div>
              <div className="space-y-3">
                <div className="h-20 bg-muted/50 animate-pulse rounded-lg" />
                <div className="h-20 bg-muted/50 animate-pulse rounded-lg" />
                <div className="h-20 bg-muted/50 animate-pulse rounded-lg" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === "general" && (
                <>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Workspace Identity</h3>
                      <p className="text-sm text-muted-foreground">Basic information about your workspace</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="workspace-name">Workspace Name</Label>
                      <Input id="workspace-name" defaultValue="Acme Inc" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="workspace-slug">Workspace URL</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">app.example.com/</span>
                        <Input id="workspace-slug" defaultValue="acme" className="flex-1" />
                      </div>
                      <p className="text-xs text-muted-foreground">This is your unique workspace identifier</p>
                    </div>
                  </div>

                  <div className="border-t border-border pt-6 space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Preferences</h3>
                      <p className="text-sm text-muted-foreground">Configure workspace-wide settings</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <div>
                          <div className="font-medium">Public workspace</div>
                          <div className="text-sm text-muted-foreground">Allow anyone to view your workspace</div>
                        </div>
                        <Switch />
                      </div>

                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <div>
                          <div className="font-medium">Email notifications</div>
                          <div className="text-sm text-muted-foreground">Send updates to all team members</div>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border pt-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-destructive mb-1">Danger Zone</h3>
                      <p className="text-sm text-muted-foreground">Irreversible actions for your workspace</p>
                    </div>
                    <Button
                      variant="outline"
                      className="text-destructive hover:bg-destructive/10 w-full bg-transparent"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Workspace
                    </Button>
                  </div>
                </>
              )}

              {activeTab === "team" && (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold mb-1">Team Members</h3>
                        <p className="text-sm text-muted-foreground">{teamMembers.length} of 5 seats used</p>
                      </div>
                      <Button size="sm" onClick={() => setInviteModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Invite Member
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {teamMembers.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-medium ${
                                member.role === "admin"
                                  ? "from-accent to-chart-3"
                                  : member.role === "member"
                                    ? "from-chart-4 to-chart-5"
                                    : ""
                              }`}
                            >
                              {member.avatar}
                            </div>
                            <div>
                              <div className="font-medium">{member.name}</div>
                              <div className="text-sm text-muted-foreground">{member.email}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${getRoleColor(member.role)}`}>
                              {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                            </span>
                            {member.role !== "owner" && (
                              <Button variant="ghost" size="icon" className="w-8 h-8">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-border pt-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold mb-1">Pending Invitations</h3>
                      <p className="text-sm text-muted-foreground">
                        {pendingInvites.filter((i) => i.status === "pending").length} active invites
                      </p>
                    </div>

                    {pendingInvites.length === 0 ? (
                      <div className="p-8 text-center bg-muted/30 rounded-lg border border-dashed border-border">
                        <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                        <p className="text-sm text-muted-foreground">No pending invitations</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3 bg-transparent"
                          onClick={() => setInviteModalOpen(true)}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Invite your first member
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {pendingInvites.map((invite) => (
                          <div
                            key={invite.id}
                            className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-muted/50 rounded-lg border border-border"
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                <Mail className="w-5 h-5 text-muted-foreground" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <div className="font-medium truncate">{invite.email}</div>
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${getRoleColor(invite.role)}`}
                                  >
                                    {invite.role.charAt(0).toUpperCase() + invite.role.slice(1)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
                                  {getStatusIcon(invite.status)}
                                  <span className="capitalize">{invite.status}</span>
                                  <span>•</span>
                                  <span>Sent {invite.sentDate}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 sm:ml-4">
                              {invite.status === "expired" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => resendInvite(invite.id)}
                                  className="flex-1 sm:flex-none"
                                >
                                  <Send className="w-3 h-3 sm:mr-1" />
                                  <span className="hidden sm:inline">Resend</span>
                                </Button>
                              )}
                              {invite.status === "pending" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => resendInvite(invite.id)}
                                  className="flex-1 sm:flex-none"
                                >
                                  <Send className="w-3 h-3 sm:mr-1" />
                                  <span className="hidden sm:inline">Resend</span>
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:bg-destructive/10 flex-1 sm:flex-none"
                                onClick={() => cancelInvite(invite.id)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === "billing" && (
                <>
                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">Current Plan</h3>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-semibold">Pro</span>
                            <span className="text-muted-foreground">$49/month</span>
                          </div>
                        </div>
                        <Crown className="w-8 h-8 text-primary" />
                      </div>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Zap className="w-4 h-4 text-accent" />
                          <span>10,000 API calls per month</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-accent" />
                          <span>Up to 5 team members</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Building2 className="w-4 h-4 text-accent" />
                          <span>15 GB storage</span>
                        </div>
                      </div>
                      <Button variant="outline" className="w-full bg-transparent">
                        Upgrade to Enterprise
                      </Button>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-4">Usage This Month</h3>
                      <div className="space-y-3">
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">API Calls</span>
                            <span className="text-sm text-muted-foreground">2,847 / 10,000</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-accent w-[28%]" />
                          </div>
                        </div>

                        <div className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">Storage</span>
                            <span className="text-sm text-muted-foreground">4.2 / 15 GB</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-[28%]" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-border pt-6">
                      <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-5 h-5" />
                          <div>
                            <div className="font-medium">•••• •••• •••• 4242</div>
                            <div className="text-sm text-muted-foreground">Expires 12/25</div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          Update
                        </Button>
                      </div>
                    </div>

                    <div className="border-t border-border pt-6">
                      <h3 className="text-lg font-semibold mb-4">Billing History</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg cursor-pointer">
                          <div>
                            <div className="font-medium">January 2026</div>
                            <div className="text-sm text-muted-foreground">Paid on Jan 1, 2026</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">$49.00</div>
                            <button className="text-sm text-primary hover:underline">Download</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg cursor-pointer">
                          <div>
                            <div className="font-medium">December 2025</div>
                            <div className="text-sm text-muted-foreground">Paid on Dec 1, 2025</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">$49.00</div>
                            <button className="text-sm text-primary hover:underline">Download</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {inviteModalOpen && (
        <InviteMemberModal
          onClose={() => setInviteModalOpen(false)}
          onInvite={(email, role) => {
            setPendingInvites([
              {
                id: Date.now().toString(),
                email,
                role: role as "admin" | "member" | "viewer",
                sentDate: "just now",
                status: "pending",
              },
              ...pendingInvites,
            ])
            setInviteModalOpen(false)
          }}
        />
      )}
    </>
  )
}
