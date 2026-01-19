"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Send, Mail, Shield, Eye, UserCog } from "lucide-react";
import { useSendInvite } from "@/hooks/user-settings";

interface InviteMemberModalProps {
  onClose: () => void;
  onInvite: () => void;
}

export function InviteMemberModal({
  onClose,
  onInvite,
}: InviteMemberModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [message, setMessage] = useState("");

  const onSuccess = () => {
    // Limpa os campos do formulário
    setEmail("");
    setRole("MEMBER");
    setMessage("");
    // Fecha o modal apenas em caso de sucesso
    onInvite();
  };

  const { mutate: sendInvite, isPending: isSending } = useSendInvite();

  const roles = [
    {
      value: "OWNER",
      label: "Admin",
      description: "Can manage workspace settings and team members",
      icon: Shield,
    },
    {
      value: "MEMBER",
      label: "Member",
      description: "Can access and use all workspace features",
      icon: UserCog,
    },
    {
      value: "VIEWER",
      label: "Viewer",
      description: "Can only view workspace content",
      icon: Eye,
    },
  ];

  const handleInvite = () => {
    if (!email) return;

    sendInvite(
      { email, role: role as "OWNER" | "MEMBER" | "VIEWER" },
      {
        onSuccess,
      }
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60]"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl z-[60] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Invite Team Member</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Send an invitation to join your workspace
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Email Input */}
          <div className="space-y-2">
            <Label htmlFor="invite-email" className="text-sm font-medium">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                autoFocus
              />
            </div>
          </div>

          {/* Role Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Role</Label>
            <div className="space-y-2">
              {roles.map((roleOption) => {
                const Icon = roleOption.icon;
                return (
                  <button
                    key={roleOption.value}
                    onClick={() => setRole(roleOption.value)}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      role === roleOption.value
                        ? "border-primary bg-primary/5"
                        : "border-border bg-muted/30 hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          role === roleOption.value
                            ? "bg-primary/10"
                            : "bg-muted"
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 ${
                            role === roleOption.value
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium mb-0.5">
                          {roleOption.label}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {roleOption.description}
                        </div>
                      </div>
                      {role === roleOption.value && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                          <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Message */}
          <div className="space-y-2">
            <Label htmlFor="invite-message" className="text-sm font-medium">
              Personal Message{" "}
              <span className="text-muted-foreground font-normal">
                (Optional)
              </span>
            </Label>
            <textarea
              id="invite-message"
              rows={3}
              placeholder="Add a personal note to your invitation..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 bg-transparent"
            disabled={isSending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleInvite}
            className="flex-1"
            disabled={!email || isSending}
          >
            {isSending ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Invite
              </>
            )}
          </Button>
        </div>
      </div>
    </>
  );
}
