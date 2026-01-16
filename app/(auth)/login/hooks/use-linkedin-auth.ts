import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import httpClient from "@/lib/http-client";
import { useAuth } from "@/context/auth-context";

interface LinkedinAuthResponse {
  authUrl: string;
}

interface LinkedinAuthError {
  message: string;
  error?: string;
}

interface LinkedinCallbackRequest {
  code: string;
  state?: string;
}

interface LinkedinCallbackResponse {
  accessToken: string;
  refreshToken: string;
  user: any;
}

// Inicia o fluxo de autenticação do LinkedIn
const initiateLinkedinAuth = async (): Promise<LinkedinAuthResponse> => {
  // Constrói a URL de callback que será chamada após a autenticação
  const callbackUrl = `${window.location.origin}/auth/callback/linkedin`;

  // Faz a requisição para o backend para obter a URL de autorização do LinkedIn
  const response = await httpClient.get("/auth/linkedin/url");

  return response.data;
};

// Processa o callback do LinkedIn após autenticação
const processLinkedinCallback = async ({
  code,
  state,
}: LinkedinCallbackRequest): Promise<LinkedinCallbackResponse> => {
  const response = await httpClient.post("/auth/linkedin", {
    code,
    state,
  });

  return response.data;
};

// Hook para lidar com a autenticação do LinkedIn
export const useLinkedinAuth = () => {
  const router = useRouter();

  return useMutation<LinkedinAuthResponse, LinkedinAuthError, void>({
    mutationFn: initiateLinkedinAuth,
    onSuccess: (data) => {
      // Redireciona para a URL de autenticação do LinkedIn
      window.location.href = data.authUrl;
    },
    onError: (error) => {
      console.error("Erro na autenticação LinkedIn:", error);
      // Aqui você pode adicionar tratamento de erro, como mostrar um toast
    },
  });
};

// Hook para processar o callback do LinkedIn (quando o usuário retorna)
export const useLinkedinCallback = () => {
  const router = useRouter();
  const { loginWithTokens } = useAuth();

  return useMutation<
    LinkedinCallbackResponse,
    LinkedinAuthError,
    LinkedinCallbackRequest
  >({
    mutationFn: processLinkedinCallback,
    onSuccess: (data) => {
      // Usa o método do contexto para atualizar o estado de autenticação
      loginWithTokens(data.accessToken, data.refreshToken, data.user);

      // Redireciona para o dashboard
      router.push("/dashboard");
    },
    onError: (error) => {
      console.error("Erro no callback LinkedIn:", error);
      // Redireciona de volta para login em caso de erro
      router.push("/login?error=linkedin_auth_failed");
    },
  });
};
