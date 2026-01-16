import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import httpClient from "@/lib/http-client";

interface SignupCredentials {
  email: string;
  password: string;
  name: string;
}

interface SignupResponse {
  user: {
    id: string;
    email: string;
    name: string;
    avatarUrl?: string;
  };
  accessToken: string;
  refreshToken: string;
}

interface SignupError {
  message: string;
  errors?: Array<{
    code: string;
    expected: string;
    received: string;
    path: string[];
  }>;
}

const signupWithEmail = async (
  credentials: SignupCredentials
): Promise<SignupResponse> => {
  const response = await httpClient.post("/auth/register", credentials);
  return response.data;
};

export const useEmailSignup = () => {
  const router = useRouter();
  const { loginWithTokens } = useAuth();

  return useMutation<SignupResponse, SignupError, SignupCredentials>({
    mutationFn: signupWithEmail,
    onSuccess: (data) => {
      // Use auth context to handle login with tokens after signup
      loginWithTokens(data.accessToken, data.refreshToken, data.user);

      // Redirect to dashboard after successful signup
      router.push("/dashboard");
    },
    onError: (error) => {
      console.error("Signup failed:", error);
    },
  });
};
