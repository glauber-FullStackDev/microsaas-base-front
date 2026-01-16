import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import httpClient from "@/lib/http-client";
import { useAuth } from "@/context/auth-context";

interface FacebookAuthResponse {
  authUrl: string;
}

interface FacebookAuthError {
  message: string;
  error?: string;
}

interface FacebookCallbackRequest {
  code: string;
  state?: string;
}

interface FacebookCallbackResponse {
  accessToken: string;
  refreshToken: string;
  user: any;
}

// Inicia o fluxo de autenticação do Facebook
const initiateFacebookAuth = async (): Promise<FacebookAuthResponse> => {
  // Constrói a URL de callback que será chamada após a autenticação
  const callbackUrl = `${window.location.origin}/auth/callback/facebook`;

  // Faz a requisição para o backend para obter a URL de autorização do Facebook
  const response = await httpClient.get("/auth/facebook/url");

  return response.data;
};

// Processa o callback do Facebook após autenticação
const processFacebookCallback = async ({
  code,
  state,
}: FacebookCallbackRequest): Promise<FacebookCallbackResponse> => {
  const response = await httpClient.post("/auth/facebook", {
    code,
    state,
  });

  return response.data;
};

// Hook para lidar com a autenticação do Facebook
export const useFacebookAuth = () => {
  const router = useRouter();

  return useMutation<FacebookAuthResponse, FacebookAuthError, void>({
    mutationFn: initiateFacebookAuth,
    onSuccess: (data) => {
      // Redireciona para a URL de autenticação do Facebook
      window.location.href = data.authUrl;
    },
    onError: (error) => {
      console.error("Erro na autenticação Facebook:", error);
      // Aqui você pode adicionar tratamento de erro, como mostrar um toast
    },
  });
};

// Hook para processar o callback do Facebook (quando o usuário retorna)
export const useFacebookCallback = () => {
  const router = useRouter();
  const { loginWithTokens } = useAuth();

  return useMutation<
    FacebookCallbackResponse,
    FacebookAuthError,
    FacebookCallbackRequest
  >({
    mutationFn: processFacebookCallback,
    onSuccess: (data) => {
      // Usa o método do contexto para atualizar o estado de autenticação
      loginWithTokens(data.accessToken, data.refreshToken, data.user);

      // Redireciona para o dashboard
      router.push("/dashboard");
    },
    onError: (error) => {
      console.error("Erro no callback Facebook:", error);
      // Redireciona de volta para login em caso de erro
      router.push("/login?error=facebook_auth_failed");
    },
  });
};
