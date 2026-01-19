import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { useToast } from "@/hooks/use-toast";

interface SendInvitePayload {
  email: string;
  role: "OWNER" | "MEMBER" | "VIEWER";
}

export const useSendInvite = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SendInvitePayload) => {
      try {
        const response = await httpClient.post("/invites", payload);
        console.log("Send invite response:", response);
        return response.data;
      } catch (error) {
        console.error("Send invite error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("Send invite success:", data);

      // Invalida queries relacionadas para atualizar a UI
      queryClient.invalidateQueries({ queryKey: ["pending-invites"] });
      queryClient.invalidateQueries({ queryKey: ["workspace-members"] });

      const email = data?.data?.email || data?.email || "usuário";

      toast({
        title: "Convite enviado",
        description: `Convite enviado para ${email} com sucesso.`,
        variant: "default",
      });
    },
    onError: (error: any) => {
      console.error("Send invite error in onError:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Erro ao enviar convite";
      const description =
        error?.response?.data?.details ||
        "Verifique o e-mail e tente novamente";

      toast({
        title: message,
        description,
        variant: "destructive",
      });
    },
  });
};
