"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  AlertCircle,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { InviteMemberModal } from "@/components/invite-member-modal";
import { CancelPlanModal } from "@/components/cancel-plan-modal";
import {
  useGetCurrentWorkspace,
  useGetWorkspaceSettings,
  useUpdateUserSetting,
  useUpdateWorkspaceSetting,
  useGetWorkspaceMembers,
  useGetPendingInvites,
  useResendInvite,
  useCancelInvite,
  useGetBillingDashboard,
  useBillingQuota,
  useCancelPlan,
} from "@/hooks/user-settings";
import { useDebounceWorkspaceUpdate } from "@/hooks/use-debounced-workspace-update";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface WorkspacePanelProps {
  onClose: () => void;
}

type WorkspaceTab = "general" | "team" | "billing";
type InviteStatus = "PENDING" | "ACCEPTED" | "EXPIRED";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "owner" | "OWNER" | "MEMBER" | "VIEWER";
}

interface PendingInvite {
  id: string;
  email: string;
  role: "OWNER" | "MEMBER" | "VIEWER";
  sentDate: string;
  status: InviteStatus;
}

export function WorkspacePanel({ onClose }: WorkspacePanelProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("general");
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [cancelPlanModalOpen, setCancelPlanModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isClosing, setIsClosing] = useState(false);

  // Hook para buscar informações do workspace atual
  const {
    data: currentWorkspace,
    isLoading: isWorkspaceLoading,
    error: workspaceError,
  } = useGetCurrentWorkspace(true);

  // Hook para atualização inteligente do workspace
  const {
    name: workspaceName,
    slug: workspaceSlug,
    updateName,
    updateSlug,
    getFieldError,
    isDirty,
    isUpdating,
    isValid,
  } = useDebounceWorkspaceUpdate({
    initialName: currentWorkspace?.account?.name || "",
    initialSlug: currentWorkspace?.account?.slug || "",
    debounceMs: 1000,
  });

  // Hook para buscar configurações do workspace
  const {
    data: workspaceSettings,
    isLoading: isWorkspaceSettingsLoading,
    error: workspaceSettingsError,
  } = useGetWorkspaceSettings(activeTab, true);

  // Hook para atualizar configurações
  const { updateSetting, isPending: isUpdatingSettings } =
    useUpdateWorkspaceSetting();

  // Hooks para dados do team
  const {
    data: workspaceMembers,
    isLoading: isLoadingMembers,
    error: membersError,
  } = useGetWorkspaceMembers(activeTab === "team");

  const {
    data: pendingInvitesData,
    isLoading: isLoadingInvites,
    error: invitesError,
  } = useGetPendingInvites(activeTab === "team");

  // Mutations para convites
  const { mutate: resendInvite, isPending: isResendingInvite } =
    useResendInvite();
  const { mutate: cancelInvite, isPending: isCancellingInvite } =
    useCancelInvite();

  // Hooks para dados de billing
  const {
    data: billingData,
    isLoading: isLoadingBilling,
    error: billingError,
  } = useGetBillingDashboard(activeTab === "billing");

  // Hooks para quotas específicas
  const { data: apiCallsQuota } = useBillingQuota("api_requests_per_month");
  const { data: storageQuota } = useBillingQuota("storage");

  // Hook para cancelar plano
  const { mutate: cancelPlanMutation, isPending: isCancellingPlan } =
    useCancelPlan();

  const teamMembers = workspaceMembers?.members?.length
    ? workspaceMembers.members.map((member) => ({
        id: member.id,
        name: member.name,
        email: member.email,
        avatar:
          member.avatar ||
          member.name
            ?.split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2) ||
          "U",
        role: member.role,
      }))
    : [];

  const pendingInvites = pendingInvitesData?.length
    ? pendingInvitesData.map((invite) => ({
        id: invite.id,
        email: invite.email,
        role: invite.role,
        sentDate: formatDistanceToNow(new Date(invite.createdAt), {
          addSuffix: true,
          locale: ptBR,
        }),
        status: invite.status as InviteStatus,
      }))
    : [];

  const handleResendInvite = (id: string) => {
    resendInvite(id);
  };

  const handleCancelInvite = (id: string) => {
    cancelInvite(id);
  };

  const handleCancelPlan = (data: { reason?: string; feedback?: string }) => {
    cancelPlanMutation(data, {
      onSuccess: (response) => {
        setCancelPlanModalOpen(false);
        // Show success message based on response
        console.log("Plan cancelled successfully:", response);
      },
      onError: (error) => {
        console.error("Failed to cancel plan:", error);
        // Error will be handled by the mutation's onError
      },
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "owner":
        return "bg-primary/20 text-primary";
      case "OWNER":
        return "bg-accent/20 text-accent";
      case "member":
        return "bg-muted text-muted-foreground";
      case "viewer":
        return "bg-chart-3/20 text-chart-3";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: InviteStatus) => {
    switch (status) {
      case "PENDING":
        return <Clock className="w-4 h-4 text-amber-600" />;
      case "ACCEPTED":
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case "EXPIRED":
        return <XCircle className="w-4 h-4 text-red-600" />;
    }
  };

  useEffect(() => {
    // Loading state baseado na aba ativa e no carregamento dos dados
    if (activeTab === "general") {
      setIsLoading(isWorkspaceLoading);
    } else if (activeTab === "team") {
      setIsLoading(isLoadingMembers || isLoadingInvites);
    } else if (activeTab === "billing") {
      setIsLoading(isLoadingBilling);
    } else {
      setIsLoading(false);
    }
  }, [
    activeTab,
    isWorkspaceLoading,
    isLoadingMembers,
    isLoadingInvites,
    isLoadingBilling,
  ]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 300);
  };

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
            <p className="text-sm text-muted-foreground mt-1">
              Manage your workspace, team, and subscription
            </p>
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
                  {workspaceError && (
                    <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg mb-4">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>
                        Failed to load workspace information. Please try again.
                      </span>
                    </div>
                  )}

                  {currentWorkspace?.account && (
                    <>
                      <div className="space-y-6">
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold text-lg">
                              {currentWorkspace.account.name
                                ? currentWorkspace.account.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)
                                : "WS"}
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg">
                                {currentWorkspace.account.name}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                @{currentWorkspace.account.slug}
                              </p>
                            </div>
                          </div>

                          {currentWorkspace.account.description && (
                            <p className="text-sm text-muted-foreground mb-4">
                              {currentWorkspace.account.description}
                            </p>
                          )}

                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">
                                Workspace ID:
                              </span>
                              <p className="font-medium font-mono text-xs break-all">
                                {currentWorkspace.account.id}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Created:
                              </span>
                              <p className="font-medium">
                                {new Date(
                                  currentWorkspace.account.createdAt
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">
                                Last updated:
                              </span>
                              <p className="font-medium">
                                {new Date(
                                  currentWorkspace.account.updatedAt
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            {currentWorkspace.account.memberCount && (
                              <div>
                                <span className="text-muted-foreground">
                                  Members:
                                </span>
                                <p className="font-medium">
                                  {currentWorkspace.account.memberCount}
                                </p>
                              </div>
                            )}
                            {currentWorkspace.account.plan && (
                              <div>
                                <span className="text-muted-foreground">
                                  Plan:
                                </span>
                                <p className="font-medium capitalize">
                                  {currentWorkspace.account.plan}
                                </p>
                              </div>
                            )}
                            {currentWorkspace.account.isActive !==
                              undefined && (
                              <div>
                                <span className="text-muted-foreground">
                                  Status:
                                </span>
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      currentWorkspace.account.isActive
                                        ? "bg-green-500"
                                        : "bg-red-500"
                                    }`}
                                  />
                                  <p className="font-medium">
                                    {currentWorkspace.account.isActive
                                      ? "Active"
                                      : "Inactive"}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-semibold mb-1">
                              Workspace Identity
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Basic information about your workspace
                            </p>
                          </div>
                          {(isDirty || isUpdating) && (
                            <div className="flex items-center gap-2 text-sm">
                              {isUpdating && (
                                <div className="w-4 h-4 border-2 border-muted border-t-primary rounded-full animate-spin" />
                              )}
                              <span className="text-muted-foreground">
                                {isUpdating ? "Saving..." : "Auto-save enabled"}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="workspace-name">Workspace Name</Label>
                          <Input
                            id="workspace-name"
                            value={workspaceName}
                            onChange={(e) => updateName(e.target.value)}
                            className={
                              getFieldError("name") ? "border-destructive" : ""
                            }
                            placeholder="Enter workspace name"
                          />
                          {getFieldError("name") && (
                            <p className="text-xs text-destructive">
                              {getFieldError("name")}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="workspace-slug">Workspace URL</Label>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                              app.example.com/
                            </span>
                            <Input
                              id="workspace-slug"
                              value={workspaceSlug}
                              onChange={(e) => updateSlug(e.target.value)}
                              className={`flex-1 ${
                                getFieldError("slug")
                                  ? "border-destructive"
                                  : ""
                              }`}
                              placeholder="workspace-url"
                            />
                          </div>
                          {getFieldError("slug") ? (
                            <p className="text-xs text-destructive">
                              {getFieldError("slug")}
                            </p>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              This is your unique workspace identifier. Only
                              lowercase letters, numbers, and hyphens are
                              allowed.
                            </p>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {!currentWorkspace?.account && !workspaceError && (
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <p className="text-muted-foreground">
                        No workspace information available
                      </p>
                    </div>
                  )}

                  <div className="border-t border-border pt-6 space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">
                        Preferences
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Configure workspace-wide settings
                      </p>
                    </div>

                    {workspaceSettingsError && (
                      <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>
                          Failed to load workspace preferences. Please try
                          again.
                        </span>
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <div>
                          <div className="font-medium">Email notifications</div>
                          <div className="text-sm text-muted-foreground">
                            Send updates to all team members
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isUpdatingSettings && (
                            <div className="w-4 h-4 border-2 border-muted border-t-accent rounded-full animate-spin" />
                          )}
                          <Switch
                            checked={
                              (workspaceSettings as any)?.data
                                ?.emailNotifications ?? true
                            }
                            onCheckedChange={(checked) => {
                              updateSetting(
                                activeTab,
                                "emailNotifications",
                                checked
                              );
                            }}
                            disabled={isUpdatingSettings}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border pt-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-destructive mb-1">
                        Danger Zone
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Irreversible actions for your workspace
                      </p>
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
                  {(membersError || invitesError) && (
                    <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg mb-4">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>
                        {membersError
                          ? "Failed to load team members. Please try again."
                          : "Failed to load pending invites. Please try again."}
                      </span>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold mb-1">
                          Team Members
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {teamMembers.length} of 5 seats used
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setInviteModalOpen(true)}
                      >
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
                                member.role === "OWNER"
                                  ? "from-accent to-chart-3"
                                  : member.role === "MEMBER"
                                  ? "from-chart-4 to-chart-5"
                                  : ""
                              }`}
                            >
                              {member.avatar}
                            </div>
                            <div>
                              <div className="font-medium">{member.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {member.email}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-medium ${getRoleColor(
                                member.role
                              )}`}
                            >
                              {member.role.charAt(0).toUpperCase() +
                                member.role.slice(1)}
                            </span>
                            {member.role !== "owner" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-8 h-8"
                              >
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
                      <h3 className="text-lg font-semibold mb-1">
                        Pending Invitations
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {
                          pendingInvites.filter((i) => i.status === "PENDING")
                            .length
                        }{" "}
                        active invites
                      </p>
                    </div>

                    {pendingInvites.length === 0 ? (
                      <div className="p-8 text-center bg-muted/30 rounded-lg border border-dashed border-border">
                        <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                        <p className="text-sm text-muted-foreground">
                          No pending invitations
                        </p>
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
                                  <div className="font-medium truncate">
                                    {invite.email}
                                  </div>
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${getRoleColor(
                                      invite.role
                                    )}`}
                                  >
                                    {invite.role.charAt(0).toUpperCase() +
                                      invite.role.slice(1)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
                                  {getStatusIcon(invite.status)}
                                  <span className="capitalize">
                                    {invite.status}
                                  </span>
                                  <span>•</span>
                                  <span>Sent {invite.sentDate}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 sm:ml-4">
                              {invite.status === "EXPIRED" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleResendInvite(invite.id)}
                                  disabled={isResendingInvite}
                                  className="flex-1 sm:flex-none"
                                >
                                  <Send className="w-3 h-3 sm:mr-1" />
                                  <span className="hidden sm:inline">
                                    Resend
                                  </span>
                                </Button>
                              )}
                              {invite.status === "PENDING" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleResendInvite(invite.id)}
                                  disabled={isResendingInvite}
                                  className="flex-1 sm:flex-none"
                                >
                                  <Send className="w-3 h-3 sm:mr-1" />
                                  <span className="hidden sm:inline">
                                    Resend
                                  </span>
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:bg-destructive/10 flex-1 sm:flex-none"
                                onClick={() => handleCancelInvite(invite.id)}
                                disabled={isCancellingInvite}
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
                  {billingError && (
                    <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg mb-4">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>
                        Failed to load billing information. Please try again.
                      </span>
                    </div>
                  )}

                  <div className="space-y-6">
                    {/* Current Plan */}
                    <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">
                            Current Plan
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-semibold">
                              {billingData?.currentPlan?.name || "Pro"}
                            </span>
                            <span className="text-muted-foreground">
                              {billingData?.currentPlan?.priceFormatted ||
                                "$49/month"}
                            </span>
                          </div>
                        </div>
                        <Crown className="w-8 h-8 text-primary" />
                      </div>

                      {billingData?.currentPlan?.description && (
                        <p className="text-sm text-muted-foreground mb-4">
                          {billingData.currentPlan.description}
                        </p>
                      )}

                      <div className="space-y-2 mb-4">
                        {billingData?.usage?.quotas?.map((quota) => (
                          <div
                            key={quota.key}
                            className="flex items-center gap-2 text-sm"
                          >
                            {quota.category === "api" && (
                              <Zap className="w-4 h-4 text-accent" />
                            )}
                            {quota.category === "storage" && (
                              <Building2 className="w-4 h-4 text-accent" />
                            )}
                            {quota.category === "team" && (
                              <Users className="w-4 h-4 text-accent" />
                            )}
                            {!["api", "storage", "team"].includes(
                              quota.category
                            ) && <Zap className="w-4 h-4 text-accent" />}
                            <span>
                              {quota.displayName}:{" "}
                              {quota.limit.toLocaleString()} {quota.unit}
                            </span>
                          </div>
                        )) || (
                          // Fallback for when no quotas are available
                          <>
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
                          </>
                        )}
                      </div>

                      <Button
                        variant="outline"
                        className="w-full bg-transparent"
                        onClick={() => {
                          handleClose();
                          router.push("/plans");
                        }}
                      >
                        Upgrade
                      </Button>
                    </div>

                    {/* Usage This Month */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4">
                        Usage This Month
                      </h3>
                      <div className="space-y-3">
                        {billingData?.usage?.quotas?.map((quota) => (
                          <div
                            key={quota.key}
                            className="p-4 bg-muted/50 rounded-lg"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">
                                {quota.displayName}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                {quota.label}
                              </span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-accent transition-all"
                                style={{
                                  width: `${Math.min(quota.percentage, 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        )) || (
                          // Fallback for when no usage data is available
                          <>
                            <div className="p-4 bg-muted/50 rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">
                                  API Calls
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  2,847 / 10,000
                                </span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-accent w-[28%]" />
                              </div>
                            </div>

                            <div className="p-4 bg-muted/50 rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">
                                  Storage
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  4.2 / 15 GB
                                </span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-[28%]" />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Payment Method */}
                    <div className="border-t border-border pt-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Payment Method
                      </h3>
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-5 h-5" />
                          <div>
                            <div className="font-medium">
                              •••• •••• •••• 4242
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Expires 12/25
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          Update
                        </Button>
                      </div>
                    </div>

                    {/* Billing History */}
                    <div className="border-t border-border pt-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Billing History
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg cursor-pointer">
                          <div>
                            <div className="font-medium">January 2026</div>
                            <div className="text-sm text-muted-foreground">
                              Paid on Jan 1, 2026
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">
                              {billingData?.currentPlan?.priceFormatted ||
                                "$49.00"}
                            </div>
                            <button className="text-sm text-primary hover:underline">
                              Download
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg cursor-pointer">
                          <div>
                            <div className="font-medium">December 2025</div>
                            <div className="text-sm text-muted-foreground">
                              Paid on Dec 1, 2025
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">
                              {billingData?.currentPlan?.priceFormatted ||
                                "$49.00"}
                            </div>
                            <button className="text-sm text-primary hover:underline">
                              Download
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Plan Cancellation - Only show if not on free plan */}
                    {billingData?.currentPlan?.name !== "Free" && (
                      <div className="border-t border-border pt-6">
                        <div className="mb-4">
                          <h3 className="text-lg font-semibold text-destructive mb-1">
                            Cancelar Plano
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Cancele sua assinatura atual. Você continuará tendo
                            acesso até o final do período de cobrança.
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          className="text-destructive hover:bg-destructive/10 w-full bg-transparent"
                          onClick={() => setCancelPlanModalOpen(true)}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancelar Plano Atual
                        </Button>
                      </div>
                    )}
                  </div>

                  {!billingData && !billingError && (
                    <div className="p-4 bg-muted/50 rounded-lg text-center">
                      <p className="text-muted-foreground">
                        No billing information available
                      </p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {inviteModalOpen && (
        <InviteMemberModal
          onClose={() => setInviteModalOpen(false)}
          onInvite={() => {
            console.log("ANANANANMSA<SMA<SMA<SMA<SM<ASM<ASM<ASM");
            setInviteModalOpen(false);
            // As queries serão invalidadas automaticamente pelo hook useSendInvite
          }}
        />
      )}

      {cancelPlanModalOpen && billingData?.currentPlan && (
        <CancelPlanModal
          open={cancelPlanModalOpen}
          onOpenChange={setCancelPlanModalOpen}
          currentPlan={{
            name: billingData.currentPlan.name || "Current Plan",
            price: billingData.currentPlan.priceCents
              ? billingData.currentPlan.priceCents / 100
              : 0,
          }}
          onConfirm={handleCancelPlan}
          isLoading={isCancellingPlan}
          freeReactivationDate={
            // Calculate approximate free plan reactivation date
            // This would ideally come from the API response
            new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          }
          currentPlanEndsAt={
            // Calculate current plan end date
            // This would ideally come from the billing data
            new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          }
        />
      )}
    </>
  );
}
