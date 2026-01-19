import { useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

interface SocialLoginResponse {
  user: {
    id: string;
    email: string;
    name: string;
    avatarUrl?: string;
  };
  accessToken: string;
  refreshToken: string;
}

interface SocialLoginError {
  message: string;
  errors?: Array<{
    code: string;
    expected: string;
    received: string;
    path: string[];
  }>;
}

type SocialProvider = "google" | "github" | "facebook" | "linkedin";

const socialLogin = async (
  provider: SocialProvider
): Promise<SocialLoginResponse> => {
  const response = await httpClient.post(`/auth/${provider}`);
  return response.data;
};

export const useSocialLogin = (provider: SocialProvider) => {
  return useMutation<SocialLoginResponse, SocialLoginError, void>({
    mutationFn: () => socialLogin(provider),
    onSuccess: (data) => {
      console.log("LOGINNNNN GOOGLE ==> ", data);
      // Store tokens in localStorage or handle authentication
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));
    },
    onError: (error) => {
      console.error(`${provider} login failed:`, error);
    },
  });
};

// Individual hooks for each provider for easier usage
export const useGoogleLogin = () => useSocialLogin("google");
export const useGithubLogin = () => useSocialLogin("github");
export const useFacebookLogin = () => useSocialLogin("facebook");
export const useLinkedinLogin = () => useSocialLogin("linkedin");
