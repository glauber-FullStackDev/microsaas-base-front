import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { useToast } from "@/hooks/use-toast";

export const useResendInvite = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteId: string) => {
      try {
        const response = await httpClient.post(`/invites/${inviteId}/resend`);
        console.log("Resend invite response:", response);
        return response.data;
      } catch (error) {
        console.error("Resend invite error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Resend invite success:", data);

      // Invalida queries para atualizar a UI
      queryClient.invalidateQueries({ queryKey: ["pending-invites"] });

      const email = data?.data?.email || data?.email || "convite";

      toast({
        title: "Convite reenviado",
        description: `Convite reenviado para ${email} com sucesso.`,
        variant: "default",
      });
    },
    onError: (error: any) => {
      console.error("Resend invite error in onError:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Erro ao reenviar convite";
      const description =
        error?.response?.data?.details || "Tente novamente em alguns momentos";

      toast({
        title: message,
        description,
        variant: "destructive",
      });
    },
  });
};
