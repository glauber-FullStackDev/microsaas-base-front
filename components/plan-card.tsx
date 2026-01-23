"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface PlanFeature {
  text: string;
  included: boolean;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: PlanFeature[];
  isPopular?: boolean;
  isCurrent?: boolean;
}

interface PlanCardProps {
  plan: Plan;
  planKey?: string;
  currentPlanKey?: string;
  onUpgrade: (plan: Plan) => void;
}

export function PlanCard({
  plan,
  planKey,
  currentPlanKey,
  onUpgrade,
}: PlanCardProps) {
  const { name, price, description, features, isPopular, isCurrent } = plan;

  // Check if this is a FREE plan and user has a paid plan
  const isFreeplanWithPaidUser =
    planKey === "free" && currentPlanKey && currentPlanKey !== "free";

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-xl border p-6 transition-all",
        isPopular
          ? "border-primary bg-card shadow-lg shadow-primary/10"
          : "border-border bg-card hover:border-muted-foreground/30",
        isCurrent && "ring-2 ring-primary/50"
      )}
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-xl font-semibold text-card-foreground">{name}</h3>
          {isPopular && (
            <Badge className="bg-primary text-primary-foreground text-xs">
              Recomendado
            </Badge>
          )}
          {isCurrent && (
            <Badge
              variant="outline"
              className="text-xs border-primary text-primary"
            >
              Plano atual
            </Badge>
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold text-card-foreground">
            R${price}
          </span>
          <span className="text-muted-foreground">/mês</span>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{description}</p>
      </div>

      {/* Features */}
      <ul className="flex-1 space-y-3 mb-6">
        {features.map((feature, index) => (
          <li
            key={index}
            className={cn(
              "flex items-start gap-3 text-sm",
              feature.included
                ? "text-card-foreground"
                : "text-muted-foreground/50"
            )}
          >
            <Check
              className={cn(
                "h-5 w-5 shrink-0",
                feature.included ? "text-primary" : "text-muted-foreground/30"
              )}
            />
            <span>{feature.text}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      {!isFreeplanWithPaidUser && (
        <Button
          onClick={() => onUpgrade(plan)}
          disabled={isCurrent}
          className={cn(
            "w-full",
            isPopular
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : isCurrent
              ? "bg-secondary text-secondary-foreground cursor-not-allowed"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
          variant={isPopular ? "default" : "secondary"}
        >
          {isCurrent ? "Plano atual" : "Fazer upgrade"}
        </Button>
      )}
      {isFreeplanWithPaidUser && (
        <div className="w-full p-3 text-center text-sm text-muted-foreground border border-dashed border-muted-foreground/30 rounded-md">
          Você já possui um plano pago
        </div>
      )}
    </div>
  );
}
