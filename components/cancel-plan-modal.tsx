"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Clock,
  X,
  ChevronDown,
  ChevronUp,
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface CancelPlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: {
    name: string;
    price: number;
  };
  onConfirm: (data: { reason?: string; feedback?: string }) => void;
  isLoading?: boolean;
  freeReactivationDate?: string;
  currentPlanEndsAt?: string;
}

const cancellationReasons = [
  { value: "too_expensive", label: "Muito caro" },
  { value: "not_using", label: "Não estou usando" },
  { value: "missing_features", label: "Faltam recursos" },
  { value: "competitor", label: "Encontrei uma alternativa melhor" },
  { value: "temporary", label: "Pausa temporária" },
  { value: "other", label: "Outro motivo" },
];

export function CancelPlanModal({
  open,
  onOpenChange,
  currentPlan,
  onConfirm,
  isLoading,
  freeReactivationDate,
  currentPlanEndsAt,
}: CancelPlanModalProps) {
  const [reason, setReason] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [showDetails, setShowDetails] = useState(false);

  const handleConfirm = () => {
    onConfirm({ reason, feedback });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getTimeUntilFreeReactivation = () => {
    if (!freeReactivationDate) return "";
    try {
      return formatDistanceToNow(new Date(freeReactivationDate), {
        addSuffix: true,
        locale: ptBR,
      });
    } catch {
      return "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl text-card-foreground flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            Cancelar plano {currentPlan.name}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Tem certeza de que deseja cancelar seu plano atual?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Current plan info */}
          <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span className="font-medium text-amber-800 dark:text-amber-200">
                O que acontecerá:
              </span>
            </div>
            <ul className="space-y-2 text-sm text-amber-700 dark:text-amber-300">
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>
                  Seu plano {currentPlan.name} será cancelado imediatamente
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Você perderá acesso aos recursos premium</span>
              </li>
              {currentPlanEndsAt && (
                <li className="flex items-start gap-2">
                  <span>•</span>
                  <span>Acesso até: {formatDate(currentPlanEndsAt)}</span>
                </li>
              )}
              {freeReactivationDate && (
                <li className="flex items-start gap-2">
                  <span>•</span>
                  <span>
                    O plano gratuito será ativado{" "}
                    {getTimeUntilFreeReactivation()}
                  </span>
                </li>
              )}
            </ul>
          </div>

          {/* Free plan reactivation info */}
          {freeReactivationDate && (
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-800 dark:text-blue-200">
                  Reativação do plano gratuito
                </span>
              </div>
              <div className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Data: {formatDate(freeReactivationDate)}</span>
                </div>
                <p>
                  Você voltará automaticamente para o plano gratuito com
                  funcionalidades básicas.
                </p>
              </div>
            </div>
          )}

          {/* Detailed breakdown toggle */}
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center justify-between w-full p-3 text-left bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
          >
            <span className="text-sm font-medium">
              Ver detalhes do cancelamento
            </span>
            {showDetails ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showDetails && (
            <div className="space-y-4 p-4 bg-muted/30 rounded-lg border border-border">
              {/* Cancellation reason */}
              <div className="space-y-2">
                <Label htmlFor="reason">
                  Qual o motivo do cancelamento? (opcional)
                </Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um motivo" />
                  </SelectTrigger>
                  <SelectContent>
                    {cancellationReasons.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Feedback */}
              <div className="space-y-2">
                <Label htmlFor="feedback">
                  Comentários adicionais (opcional)
                </Label>
                <Textarea
                  id="feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Conte-nos como podemos melhorar..."
                  className="resize-none"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Seu feedback nos ajuda a melhorar o produto.
                </p>
              </div>
            </div>
          )}

          {/* Alternative suggestion */}
          <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
              💡 Que tal uma pausa?
            </p>
            <p className="text-sm text-green-700 dark:text-green-300">
              Você pode pausar temporariamente seu plano e reativar quando
              precisar. Entre em contato conosco para mais opções.
            </p>
          </div>
        </div>

        <DialogFooter className="flex gap-3 sm:gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 border-border text-card-foreground hover:bg-secondary"
          >
            Manter Plano
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
            variant="destructive"
            className="flex-1"
          >
            {isLoading ? (
              "Cancelando..."
            ) : (
              <>
                <X className="h-4 w-4 mr-2" />
                Confirmar Cancelamento
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
