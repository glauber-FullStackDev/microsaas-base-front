"use client";

import { Calendar, Users, FolderKanban, Mail, Activity, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CancelPlanModal } from "@/components/cancel-plan-modal";
import { useCancelPlan } from "@/hooks/user-settings";
import { useToast } from "@/hooks/use-toast";
import type { Plan } from "./plan-card";

interface Quota {
  key: string;
  displayName: string;
  category: string;
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  label: string;
  unit: string;
}

interface CurrentPlanHeaderProps {
  plan: Plan;
  renewalDays: number;
  quotas: Quota[];
}

// Map quota keys to appropriate icons
const getQuotaIcon = (key: string) => {
  const iconMap: Record<string, any> = {
    users: Users,
    projects: FolderKanban,
    invites: Mail,
    default: Activity,
  };
  return iconMap[key] || iconMap.default;
};

// Get display label for quota
const getQuotaDisplayLabel = (quota: Quota) => {
  return quota.label || quota.displayName || quota.unit;
};

export function CurrentPlanHeader({
  plan,
  renewalDays,
  quotas,
}: CurrentPlanHeaderProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const cancelPlanMutation = useCancelPlan();
  const { toast } = useToast();

  const handleCancelPlan = async (data: {
    reason?: string;
    feedback?: string;
  }) => {
    try {
      const result = await cancelPlanMutation.mutateAsync(data);

      toast({
        title: "Plano cancelado com sucesso",
        description: result.message || "Seu plano foi cancelado.",
      });

      setShowCancelModal(false);
    } catch (error: any) {
      console.error("Failed to cancel plan:", error);

      toast({
        title: "Erro ao cancelar plano",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  // Don't show cancel button for free plans
  const showCancelButton = plan.price > 0;

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Plan info */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-card-foreground">
                Seu plano atual:{" "}
                <span className="text-primary">{plan.name}</span>
              </h2>
              <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                Ativa
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Renovação em {renewalDays} dias</span>
            </div>
          </div>

          {/* Usage limits and actions */}
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            {/* Usage limits - dynamic based on quotas */}
            <div className="flex flex-wrap gap-6">
              {quotas.map((quota) => {
                const Icon = getQuotaIcon(quota.key);
                const displayLabel = getQuotaDisplayLabel(quota);

                return (
                  <div key={quota.key} className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <div className="text-sm">
                      <span className="text-muted-foreground ml-1">
                        {displayLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Cancel button - only show for paid plans */}
            {showCancelButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCancelModal(true)}
                className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:border-destructive/50"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar Plano
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Plan Modal */}
      <CancelPlanModal
        open={showCancelModal}
        onOpenChange={setShowCancelModal}
        currentPlan={{
          name: plan.name,
          price: plan.price,
        }}
        onConfirm={handleCancelPlan}
        isLoading={cancelPlanMutation.isPending}
      />
    </>
  );
}
