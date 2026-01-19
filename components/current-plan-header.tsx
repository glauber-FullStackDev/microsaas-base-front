"use client"

import { Calendar, Users, FolderKanban, Mail } from "lucide-react"
import type { Plan } from "./plan-card"

interface CurrentPlanHeaderProps {
  plan: Plan
  renewalDays: number
  limits: {
    users: { current: number; max: number }
    projects: { current: number; max: number }
    invites: { current: number; max: number }
  }
}

export function CurrentPlanHeader({
  plan,
  renewalDays,
  limits,
}: CurrentPlanHeaderProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Plan info */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold text-card-foreground">
              Seu plano atual: <span className="text-primary">{plan.name}</span>
            </h2>
            <span className="inline-flex items-center rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
              Ativa
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Renovação em {renewalDays} dias</span>
          </div>
        </div>

        {/* Usage limits */}
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div className="text-sm">
              <span className="text-card-foreground font-medium">
                {limits.users.current}/{limits.users.max}
              </span>
              <span className="text-muted-foreground ml-1">usuários</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
            <div className="text-sm">
              <span className="text-card-foreground font-medium">
                {limits.projects.current}/{limits.projects.max}
              </span>
              <span className="text-muted-foreground ml-1">projetos</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <div className="text-sm">
              <span className="text-card-foreground font-medium">
                {limits.invites.current}/{limits.invites.max}
              </span>
              <span className="text-muted-foreground ml-1">convites/mês</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
