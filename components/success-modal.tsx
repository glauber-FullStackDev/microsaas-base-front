"use client"

import { CheckCircle2, Users, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Plan } from "./plan-card"

interface SuccessModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  newPlan: Plan
  onInviteTeam: () => void
  onExploreFeatures: () => void
}

export function SuccessModal({
  open,
  onOpenChange,
  newPlan,
  onInviteTeam,
  onExploreFeatures,
}: SuccessModalProps) {
  // Get features that are included in the new plan
  const unlockedFeatures = newPlan.features
    .filter((f) => f.included)
    .slice(0, 4)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/20">
            <CheckCircle2 className="h-10 w-10 text-success" />
          </div>
          <DialogTitle className="text-2xl text-card-foreground">
            Upgrade concluído!
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Você agora está no plano{" "}
            <span className="font-semibold text-primary">{newPlan.name}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Unlocked features */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-card-foreground">
              O que foi desbloqueado:
            </p>
            <ul className="space-y-2">
              {unlockedFeatures.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  {feature.text}
                </li>
              ))}
            </ul>
          </div>

          {/* CTAs */}
          <div className="space-y-3">
            <Button
              onClick={onInviteTeam}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Users className="mr-2 h-4 w-4" />
              Convidar membro do time
            </Button>
            <Button
              onClick={onExploreFeatures}
              variant="outline"
              className="w-full border-border text-card-foreground hover:bg-secondary bg-transparent"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Explorar novos recursos
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
