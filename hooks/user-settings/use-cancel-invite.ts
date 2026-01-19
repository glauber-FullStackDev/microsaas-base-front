import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { useToast } from "@/hooks/use-toast";

export const useCancelInvite = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteId: string) => {
      try {
        const response = await httpClient.delete(`/invites/${inviteId}`);
        console.log("Cancel invite response:", response);
        return response.data;
      } catch (error) {
        console.error("Cancel invite error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Cancel invite success:", data);

      // Invalida queries para atualizar a UI
      queryClient.invalidateQueries({ queryKey: ["pending-invites"] });

      const email = data?.data?.email || data?.email || "convite";

      toast({
        title: "Convite cancelado",
        description: `Convite para ${email} foi cancelado.`,
        variant: "default",
      });
    },
    onError: (error: any) => {
      console.error("Cancel invite error in onError:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Erro ao cancelar convite";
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
