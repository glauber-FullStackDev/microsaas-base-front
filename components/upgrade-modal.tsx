"use client"

import { useState } from "react"
import { ArrowRight, Shield, Clock, Zap, CreditCard, QrCode, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Plan } from "./plan-card"

type PaymentMethod = "pix" | "credit-card"

interface UpgradeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentPlan: Plan
  newPlan: Plan
  onConfirm: (paymentMethod: PaymentMethod) => void
  isLoading?: boolean
}

export function UpgradeModal({
  open,
  onOpenChange,
  currentPlan,
  newPlan,
  onConfirm,
  isLoading,
}: UpgradeModalProps) {
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>("pix")
  
  const priceDifference = newPlan.price - currentPlan.price
  const proRataValue = Math.round(priceDifference * 0.4)
  const pixDiscount = Math.round(proRataValue * 0.05)
  const finalPixValue = proRataValue - pixDiscount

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

        <div className="space-y-5 py-4">
          {/* Plan transition */}
          <div className="flex items-center justify-center gap-4 p-4 bg-secondary/50 rounded-lg">
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">De</p>
              <p className="font-medium text-card-foreground">{currentPlan.name}</p>
              <p className="text-sm text-muted-foreground">R${currentPlan.price}/mês</p>
            </div>
            <ArrowRight className="h-5 w-5 text-primary" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">Para</p>
              <p className="font-medium text-primary">{newPlan.name}</p>
              <p className="text-sm text-muted-foreground">R${newPlan.price}/mês</p>
            </div>
          </div>

          {/* Payment method selection */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-card-foreground">Forma de pagamento</p>
            <div className="grid grid-cols-2 gap-3">
              {/* PIX Option */}
              <button
                type="button"
                onClick={() => setSelectedPayment("pix")}
                className={cn(
                  "relative flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all",
                  selectedPayment === "pix"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-secondary/30 hover:border-muted-foreground/50"
                )}
              >
                {selectedPayment === "pix" && (
                  <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
                <QrCode className={cn(
                  "h-8 w-8",
                  selectedPayment === "pix" ? "text-primary" : "text-muted-foreground"
                )} />
                <span className={cn(
                  "font-medium",
                  selectedPayment === "pix" ? "text-primary" : "text-card-foreground"
                )}>
                  PIX
                </span>
                <span className="text-xs text-success font-medium">
                  5% de desconto
                </span>
              </button>

              {/* Credit Card Option */}
              <button
                type="button"
                onClick={() => setSelectedPayment("credit-card")}
                className={cn(
                  "relative flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all",
                  selectedPayment === "credit-card"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-secondary/30 hover:border-muted-foreground/50"
                )}
              >
                {selectedPayment === "credit-card" && (
                  <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
                <CreditCard className={cn(
                  "h-8 w-8",
                  selectedPayment === "credit-card" ? "text-primary" : "text-muted-foreground"
                )} />
                <span className={cn(
                  "font-medium",
                  selectedPayment === "credit-card" ? "text-primary" : "text-card-foreground"
                )}>
                  Cartão de Crédito
                </span>
                <span className="text-xs text-muted-foreground">
                  Até 12x sem juros
                </span>
              </button>
            </div>
          </div>

          {/* Pricing breakdown */}
          <div className="space-y-3 p-4 border border-border rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Valor proporcional</span>
              <span className="font-medium text-card-foreground">R${proRataValue}</span>
            </div>
            {selectedPayment === "pix" && (
              <div className="flex justify-between text-sm">
                <span className="text-success">Desconto PIX (5%)</span>
                <span className="font-medium text-success">-R${pixDiscount}</span>
              </div>
            )}
            <div className="border-t border-border pt-3 flex justify-between">
              <span className="font-medium text-card-foreground">Total agora</span>
              <span className="font-bold text-lg text-primary">
                R${selectedPayment === "pix" ? finalPixValue : proRataValue}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Próxima renovação</span>
              <span className="font-medium text-card-foreground">R${newPlan.price}/mês</span>
            </div>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center text-center p-3 bg-secondary/30 rounded-lg">
              <Shield className="h-5 w-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Sem fidelidade</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-secondary/30 rounded-lg">
              <Clock className="h-5 w-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Cancele quando quiser</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-secondary/30 rounded-lg">
              <Zap className="h-5 w-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Upgrade imediato</span>
            </div>
          </div>
        </div>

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
            ) : selectedPayment === "pix" ? (
              <>
                <QrCode className="h-4 w-4 mr-2" />
                Pagar com PIX
              </>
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
  )
}
