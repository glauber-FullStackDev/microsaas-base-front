"use client";

import { useState } from "react";
import { CurrentPlanHeader } from "@/components/current-plan-header";
import { PlanCard, type Plan } from "@/components/plan-card";
import { UpgradeModal } from "@/components/upgrade-modal";
import { SuccessModal } from "@/components/success-modal";
import {
  useGetCurrentPlan,
  useGetAvailablePlans,
  useGetBillingDashboard,
  useGetUpgradeProportional,
  useCreateCheckoutSession,
} from "@/hooks/user-settings";
import type {
  AvailablePlan,
  CurrentPlan,
  PlanFeature,
} from "@/hooks/user-settings";
import { useToast } from "@/hooks/use-toast";

// Map API plan features to component format
const mapApiFeaturesToPlanFeatures = (
  apiFeatures: PlanFeature[] = []
): Array<{ text: string; included: boolean }> => {
  return apiFeatures.map((feature) => ({
    text: feature.maxValue
      ? feature.maxValue === -1
        ? `${feature.name} (ilimitado)`
        : `${feature.name} (até ${feature.maxValue.toLocaleString()} ${
            feature.unit
          })`
      : feature.name,
    included: true, // All features from API are included
  }));
};

// Map API data to Plan interface
const mapApiPlanToPlan = (
  apiPlan: AvailablePlan | CurrentPlan,
  isCurrent = false,
  isPopular = false
): Plan => ({
  id: apiPlan.id,
  name: apiPlan.name,
  price: apiPlan.priceCents / 100, // Convert cents to reais
  description: apiPlan.description,
  features: mapApiFeaturesToPlanFeatures(apiPlan.features),
  isCurrent,
  isPopular,
});

export default function PlansPage() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedPlanKey, setSelectedPlanKey] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Toast for notifications
  const { toast } = useToast();

  // Fetch data from API
  const { data: currentPlanData, isLoading: currentPlanLoading } =
    useGetCurrentPlan();
  const { data: availablePlansData, isLoading: availablePlansLoading } =
    useGetAvailablePlans();
  const { data: billingDashboard, isLoading: billingDashboardLoading } =
    useGetBillingDashboard();

  // Fetch upgrade proportional data when a plan is selected
  const { data: upgradeData, isLoading: upgradeLoading } =
    useGetUpgradeProportional(
      selectedPlanKey,
      showUpgradeModal && !!selectedPlanKey
    );

  // Checkout session mutation
  const createCheckoutSessionMutation = useCreateCheckoutSession();

  const handleUpgradeClick = (plan: Plan) => {
    if (plan.isCurrent) return;

    // Find the API plan data to get the key and id
    const apiPlan = availablePlansData?.plans.find((p) => p.id === plan.id);
    if (apiPlan) {
      setSelectedPlanKey(apiPlan.key);
      setSelectedPlanId(apiPlan.id);
    }

    setSelectedPlan(plan);
    setShowUpgradeModal(true);
  };

  const handleConfirmUpgrade = async (paymentMethod: "pix" | "credit-card") => {
    if (!selectedPlanId) {
      toast({
        title: "Erro",
        description: "Nenhum plano selecionado. Tente novamente.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Map payment method to API format
      const method =
        paymentMethod === "credit-card" ? "CARD_RECURRING" : "PIX_ONE_TIME";

      // Create checkout session
      await createCheckoutSessionMutation.mutateAsync({
        planId: selectedPlanId,
        method,
      });

      // Show success toast
      toast({
        title: "Redirecionando para pagamento",
        description: `Abrindo ${
          paymentMethod === "pix" ? "PIX" : "página de cartão"
        } em nova aba...`,
      });

      // Close upgrade modal - the checkout session will open in a new tab
      setShowUpgradeModal(false);

      // Note: Success modal should only be shown after actual payment completion
      // For now, we just redirect to checkout - payment completion would be handled
      // by webhooks or a return URL that shows success
    } catch (error: any) {
      console.error("Failed to create checkout session:", error);

      // Show error toast with detailed message
      toast({
        title: "Erro ao processar pagamento",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInviteTeam = () => {
    setShowSuccessModal(false);
    // Navigate to team invite page or open invite modal
    alert("Abrindo convite para equipe...");
  };

  const handleExploreFeatures = () => {
    setShowSuccessModal(false);
    // Navigate to features page
    alert("Explorando novos recursos...");
  };

  // Show loading state
  if (currentPlanLoading || availablePlansLoading || billingDashboardLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-lg text-muted-foreground">
              Carregando planos...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (!currentPlanData || !availablePlansData || !billingDashboard) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <p className="text-lg text-destructive">
              Erro ao carregar planos. Tente novamente.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Map API data to component format
  const currentPlan = mapApiPlanToPlan(currentPlanData.plan, true);
  const displayPlans = availablePlansData.plans.map((apiPlan) =>
    mapApiPlanToPlan(
      apiPlan,
      apiPlan.id === currentPlanData.plan.id,
      apiPlan.key === "pro" // Mark 'pro' as popular, can be adjusted based on API data
    )
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl text-balance">
            Planos e Assinatura
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Escolha o plano ideal para sua equipe crescer.
          </p>
        </div>

        {/* Current plan status */}
        <div className="mb-12">
          <CurrentPlanHeader
            plan={currentPlan}
            renewalDays={billingDashboard.currentPlan.renewalDays}
            quotas={billingDashboard.usage?.quotas || []}
          />
        </div>

        {/* Plans comparison */}
        <div className="grid gap-6 md:grid-cols-4">
          {displayPlans.map((plan) => {
            // Find the API plan data to get the key
            const apiPlan = availablePlansData?.plans.find(
              (p) => p.id === plan.id
            );
            const currentApiPlan = availablePlansData?.plans.find(
              (p) => p.id === currentPlanData.plan.id
            );

            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                planKey={apiPlan?.key}
                currentPlanKey={currentApiPlan?.key}
                onUpgrade={handleUpgradeClick}
              />
            );
          })}
        </div>

        {/* Upgrade modal */}
        {selectedPlan && (
          <UpgradeModal
            open={showUpgradeModal}
            onOpenChange={setShowUpgradeModal}
            currentPlan={currentPlan}
            newPlan={selectedPlan}
            onConfirm={handleConfirmUpgrade}
            isLoading={isLoading}
            upgradeData={upgradeData}
            upgradeLoading={upgradeLoading}
          />
        )}

        {/* Success modal */}
        {selectedPlan && (
          <SuccessModal
            open={showSuccessModal}
            onOpenChange={setShowSuccessModal}
            newPlan={selectedPlan}
            onInviteTeam={handleInviteTeam}
            onExploreFeatures={handleExploreFeatures}
          />
        )}
      </div>
    </div>
  );
}
