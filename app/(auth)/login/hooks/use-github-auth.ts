import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import httpClient from "@/lib/http-client";
import { useAuth } from "@/context/auth-context";

interface GithubAuthResponse {
  authUrl: string;
}

interface GithubAuthError {
  message: string;
  error?: string;
}

interface GithubCallbackRequest {
  code: string;
  state?: string;
}

interface GithubCallbackResponse {
  accessToken: string;
  refreshToken: string;
  user: any;
}

// Inicia o fluxo de autenticação do GitHub
const initiateGithubAuth = async (): Promise<GithubAuthResponse> => {
  // Constrói a URL de callback que será chamada após a autenticação
  const callbackUrl = `${window.location.origin}/auth/callback/github`;

  // Faz a requisição para o backend para obter a URL de autorização do GitHub
  const response = await httpClient.get("/auth/github/url");

  return response.data;
};

// Processa o callback do GitHub após autenticação
const processGithubCallback = async ({
  code,
  state,
}: GithubCallbackRequest): Promise<GithubCallbackResponse> => {
  const response = await httpClient.post("/auth/github", {
    code,
    state,
  });

  return response.data;
};

// Hook para lidar com a autenticação do GitHub
export const useGithubAuth = () => {
  const router = useRouter();

  return useMutation<GithubAuthResponse, GithubAuthError, void>({
    mutationFn: initiateGithubAuth,
    onSuccess: (data) => {
      // Redireciona para a URL de autenticação do GitHub
      window.location.href = data.authUrl;
    },
    onError: (error) => {
      console.error("Erro na autenticação GitHub:", error);
      // Aqui você pode adicionar tratamento de erro, como mostrar um toast
    },
  });
};

// Hook para processar o callback do GitHub (quando o usuário retorna)
export const useGithubCallback = () => {
  const router = useRouter();
  const { loginWithTokens } = useAuth();

  return useMutation<
    GithubCallbackResponse,
    GithubAuthError,
    GithubCallbackRequest
  >({
    mutationFn: processGithubCallback,
    onSuccess: (data) => {
      // Usa o método do contexto para atualizar o estado de autenticação
      loginWithTokens(data.accessToken, data.refreshToken, data.user);

      // Redireciona para o dashboard
      router.push("/dashboard");
    },
    onError: (error) => {
      console.error("Erro no callback GitHub:", error);
      // Redireciona de volta para login em caso de erro
      router.push("/login?error=github_auth_failed");
    },
  });
};
