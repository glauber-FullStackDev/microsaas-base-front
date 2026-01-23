"use client";

import { useState } from "react";
import {
  ArrowRight,
  Shield,
  Clock,
  Zap,
  CreditCard,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Plan } from "./plan-card";

type PaymentMethod = "credit-card";

interface UpgradeData {
  currentPlan?: {
    id: string;
    key: string;
    name: string;
    description: string;
    priceCents: number;
    priceFormatted: string;
    currency: string;
    interval: string;
    isActive: boolean;
    features: Array<{
      key: string;
      name: string;
      description: string;
      maxValue: number;
      unit: string;
      category: string;
    }>;
  };
  targetPlan?: {
    id: string;
    key: string;
    name: string;
    description: string;
    priceCents: number;
    priceFormatted: string;
    currency: string;
    interval: string;
    isActive: boolean;
    features: Array<{
      key: string;
      name: string;
      description: string;
      maxValue: number;
      unit: string;
      category: string;
    }>;
  };
  daysRemaining?: number;
  totalDaysInPeriod?: number;
  targetPlanPriceCents?: number;
  proportionalPriceCents?: number;
  proportionalPriceFormatted?: string;
  periodPercentage?: number;
}

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: Plan;
  newPlan: Plan;
  onConfirm: (paymentMethod: PaymentMethod) => void;
  isLoading?: boolean;
  upgradeData?: UpgradeData;
  upgradeLoading?: boolean;
}

export function UpgradeModal({
  open,
  onOpenChange,
  currentPlan,
  newPlan,
  onConfirm,
  isLoading,
  upgradeData,
  upgradeLoading,
}: UpgradeModalProps) {
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentMethod>("credit-card");

  // Use API data - no discounts
  const proRataValue = upgradeData?.proportionalPriceCents;
  const proRataFormatted = upgradeData?.proportionalPriceFormatted;

  // Debug: log upgrade data to see what's being received
  console.log("UpgradeModal - upgradeData:", upgradeData);
  console.log("UpgradeModal - upgradeLoading:", upgradeLoading);
  console.log("UpgradeModal - proRataValue (cents):", proRataValue);
  console.log("UpgradeModal - proRataFormatted:", proRataFormatted);

  // Show loading state if upgrade data is being fetched
  const isDataLoading = upgradeLoading || (!upgradeData && open);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl text-card-foreground">
            Confirmar upgrade para {newPlan.name}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Revise os detalhes e escolha a forma de pagamento.
          </DialogDescription>
        </DialogHeader>

        {isDataLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="text-sm text-muted-foreground">
              Calculando valores de upgrade...
            </p>
            <p className="text-xs text-muted-foreground">Aguarde um momento</p>
          </div>
        ) : (
          <div className="space-y-5 py-4">
            {/* Plan transition */}
            <div className="flex items-center justify-center gap-4 p-4 bg-secondary/50 rounded-lg">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">De</p>
                <p className="font-medium text-card-foreground">
                  {currentPlan.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  R${currentPlan.price}/mês
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-primary" />
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">Para</p>
                <p className="font-medium text-primary">{newPlan.name}</p>
                <p className="text-sm text-muted-foreground">
                  R${newPlan.price}/mês
                </p>
              </div>
            </div>

            {/* Payment method selection */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-card-foreground">
                Forma de pagamento
              </p>
              <div className="flex justify-center">
                {/* Credit Card Option */}
                <div className="w-full max-w-xs">
                  <div className="relative flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-primary bg-primary/10 transition-all">
                    <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                    <CreditCard className="h-8 w-8 text-primary" />
                    <span className="font-medium text-primary">
                      Cartão de Crédito
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Até 12x sem juros
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing breakdown */}
            <div className="space-y-3 p-4 border border-border rounded-lg">
              {isDataLoading ? (
                <div className="flex justify-center items-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  <span className="ml-2 text-sm text-muted-foreground">
                    Calculando valores...
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Valor proporcional
                    </span>
                    <span className="font-medium text-card-foreground">
                      {proRataFormatted || `R$${proRataValue || 0}`}
                    </span>
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between">
                    <span className="font-medium text-card-foreground">
                      Total agora
                    </span>
                    <span className="font-bold text-lg text-primary">
                      {proRataFormatted || `R$${proRataValue || 0}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Próxima renovação
                    </span>
                    <span className="font-medium text-card-foreground">
                      {upgradeData?.targetPlan?.priceFormatted ||
                        `R$${newPlan.price}/mês`}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col items-center text-center p-3 bg-secondary/30 rounded-lg">
                <Shield className="h-5 w-5 text-primary mb-1" />
                <span className="text-xs text-muted-foreground">
                  Sem fidelidade
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-3 bg-secondary/30 rounded-lg">
                <Clock className="h-5 w-5 text-primary mb-1" />
                <span className="text-xs text-muted-foreground">
                  Cancele quando quiser
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-3 bg-secondary/30 rounded-lg">
                <Zap className="h-5 w-5 text-primary mb-1" />
                <span className="text-xs text-muted-foreground">
                  Upgrade imediato
                </span>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-3 sm:gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 border-border text-card-foreground hover:bg-secondary"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => onConfirm(selectedPayment)}
            disabled={isLoading}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isLoading ? (
              "Processando..."
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Pagar com Cartão
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
