"use client";

import { useState } from "react";
import { CurrentPlanHeader } from "@/components/current-plan-header";
import { PlanCard, type Plan } from "@/components/plan-card";
import { UpgradeModal } from "@/components/upgrade-modal";
import { SuccessModal } from "@/components/success-modal";

// Mock data - in production this would come from the user's data
const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 49,
    description: "Para pequenas equipes começando.",
    features: [
      { text: "Até 3 usuários", included: true },
      { text: "5 projetos ativos", included: true },
      { text: "10 convites por mês", included: true },
      { text: "Suporte por email", included: true },
      { text: "Relatórios básicos", included: true },
      { text: "Integrações avançadas", included: false },
      { text: "API access", included: false },
    ],
    isCurrent: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: 99,
    description: "Para equipes em crescimento.",
    features: [
      { text: "Até 10 usuários", included: true },
      { text: "Projetos ilimitados", included: true },
      { text: "50 convites por mês", included: true },
      { text: "Suporte prioritário", included: true },
      { text: "Relatórios avançados", included: true },
      { text: "Integrações avançadas", included: true },
      { text: "API access", included: false },
    ],
    isPopular: true,
  },
  {
    id: "business",
    name: "Business",
    price: 199,
    description: "Para grandes organizações.",
    features: [
      { text: "Usuários ilimitados", included: true },
      { text: "Projetos ilimitados", included: true },
      { text: "Convites ilimitados", included: true },
      { text: "Suporte dedicado 24/7", included: true },
      { text: "Relatórios customizados", included: true },
      { text: "Integrações avançadas", included: true },
      { text: "API access completo", included: true },
    ],
  },
];

const currentLimits = {
  users: { current: 2, max: 3 },
  projects: { current: 4, max: 5 },
  invites: { current: 7, max: 10 },
};

export default function PlansPage() {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPlanData, setCurrentPlanData] = useState<Plan>(plans[0]);

  const handleUpgradeClick = (plan: Plan) => {
    if (plan.isCurrent) return;
    setSelectedPlan(plan);
    setShowUpgradeModal(true);
  };

  const handleConfirmUpgrade = async (paymentMethod: "pix" | "credit-card") => {
    setIsLoading(true);
    // Simulate API call with payment method
    console.log(`Processing payment with: ${paymentMethod}`);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    setShowUpgradeModal(false);

    // Update plans to reflect new current plan
    if (selectedPlan) {
      setCurrentPlanData(selectedPlan);
      setShowSuccessModal(true);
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

  // Update the plans array to reflect current plan
  const displayPlans = plans.map((plan) => ({
    ...plan,
    isCurrent: plan.id === currentPlanData.id,
  }));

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
            plan={currentPlanData}
            renewalDays={12}
            limits={currentLimits}
          />
        </div>

        {/* Plans comparison */}
        <div className="grid gap-6 md:grid-cols-3">
          {displayPlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onUpgrade={handleUpgradeClick}
            />
          ))}
        </div>

        {/* Upgrade modal */}
        {selectedPlan && (
          <UpgradeModal
            open={showUpgradeModal}
            onOpenChange={setShowUpgradeModal}
            currentPlan={currentPlanData}
            newPlan={selectedPlan}
            onConfirm={handleConfirmUpgrade}
            isLoading={isLoading}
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
