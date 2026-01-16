import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import httpClient from "@/lib/http-client";
import { useAuth } from "@/context/auth-context";

interface GoogleAuthResponse {
  authUrl: string;
}

interface GoogleAuthError {
  message: string;
  error?: string;
}

interface GoogleCallbackRequest {
  code: string;
  state?: string;
}

interface GoogleCallbackResponse {
  accessToken: string;
  refreshToken: string;
  user: any;
}

// Inicia o fluxo de autenticação do Google
const initiateGoogleAuth = async (): Promise<GoogleAuthResponse> => {
  // Constrói a URL de callback que será chamada após a autenticação
  const callbackUrl = `${window.location.origin}/auth/callback/google`;

  // Faz a requisição para o backend para obter a URL de autorização do Google
  const response = await httpClient.get("/auth/google/url");

  return response.data;
};

// Processa o callback do Google após autenticação
const processGoogleCallback = async ({
  code,
  state,
}: GoogleCallbackRequest): Promise<GoogleCallbackResponse> => {
  const response = await httpClient.post("/auth/google", {
    code,
    state,
  });

  return response.data;
};

// Hook para lidar com a autenticação do Google
export const useGoogleAuth = () => {
  const router = useRouter();

  return useMutation<GoogleAuthResponse, GoogleAuthError, void>({
    mutationFn: initiateGoogleAuth,
    onSuccess: (data) => {
      // Redireciona para a URL de autenticação do Google
      window.location.href = data.authUrl;
    },
    onError: (error) => {
      console.error("Erro na autenticação Google:", error);
      // Aqui você pode adicionar tratamento de erro, como mostrar um toast
    },
  });
};

// Hook para processar o callback do Google (quando o usuário retorna)
export const useGoogleCallback = () => {
  const router = useRouter();
  const { loginWithTokens } = useAuth();

  return useMutation<
    GoogleCallbackResponse,
    GoogleAuthError,
    GoogleCallbackRequest
  >({
    mutationFn: processGoogleCallback,
    onSuccess: (data) => {
      // Usa o método do contexto para atualizar o estado de autenticação
      loginWithTokens(data.accessToken, data.refreshToken, data.user);

      // Redireciona para o dashboard
      router.push("/dashboard");
    },
    onError: (error) => {
      console.error("Erro no callback Google:", error);
      // Redireciona de volta para login em caso de erro
      router.push("/login?error=google_auth_failed");
    },
  });
};
