import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import httpClient from "@/lib/http-client";

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  user: {
    id: string;
    email: string;
    name: string;
    avatarUrl?: string;
  };
  accessToken: string;
  refreshToken: string;
}

interface LoginError {
  message: string;
  errors?: Array<{
    code: string;
    expected: string;
    received: string;
    path: string[];
  }>;
}

const loginWithEmail = async (
  credentials: LoginCredentials
): Promise<LoginResponse> => {
  const response = await httpClient.post("/auth/login", credentials);
  return response.data;
};

export const useEmailLogin = () => {
  const router = useRouter();
  const { loginWithTokens } = useAuth();

  return useMutation<LoginResponse, LoginError, LoginCredentials>({
    mutationFn: loginWithEmail,
    onSuccess: (data) => {
      // Use auth context to handle login with tokens
      loginWithTokens(data.accessToken, data.refreshToken, data.user);

      // Redirect to dashboard after successful login
      router.push("/dashboard");
    },
    onError: (error) => {
      console.error("Login failed:", error);
    },
  });
};
