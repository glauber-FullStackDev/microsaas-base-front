"use client";

import { useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLinkedinCallback } from "../../login/hooks/use-linkedin-auth";
import { Loader2 } from "lucide-react";

function LinkedinCallbackContent() {
  const searchParams = useSearchParams();
  const linkedinCallbackMutation = useLinkedinCallback();
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Evita múltiplas execuções
    if (hasProcessed.current) {
      return;
    }

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error) {
      console.error("Erro na autenticação LinkedIn:", error);
      // Redireciona para login com erro
      window.location.href = "/login?error=linkedin_auth_failed";
      hasProcessed.current = true;
      return;
    }

    if (code && !linkedinCallbackMutation.isPending) {
      hasProcessed.current = true;
      linkedinCallbackMutation.mutate({
        code,
        state: state || undefined,
      });
    } else if (!code) {
      // Se não há código, redireciona para login
      window.location.href = "/login?error=no_auth_code";
      hasProcessed.current = true;
    }
  }, [
    searchParams,
    linkedinCallbackMutation.mutate,
    linkedinCallbackMutation.isPending,
  ]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
        <h2 className="text-lg font-semibold mb-2">
          Processando autenticação...
        </h2>
        <p className="text-muted-foreground">
          Aguarde enquanto confirmamos sua autenticação com o LinkedIn.
        </p>
      </div>
    </div>
  );
}

export default function LinkedinCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <LinkedinCallbackContent />
    </Suspense>
  );
}
