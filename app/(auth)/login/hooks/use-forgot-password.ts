import { useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

interface ForgotPasswordRequest {
  email: string;
}

interface ForgotPasswordResponse {
  message: string;
  success: boolean;
}

interface ForgotPasswordError {
  message: string;
  errors?: Array<{
    code: string;
    expected: string;
    received: string;
    path: string[];
  }>;
}

const sendForgotPasswordRequest = async (
  data: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> => {
  const response = await httpClient.post("/auth/forgot-password", data);
  return response.data;
};

export const useForgotPassword = () => {
  return useMutation<
    ForgotPasswordResponse,
    ForgotPasswordError,
    ForgotPasswordRequest
  >({
    mutationFn: sendForgotPasswordRequest,
    onSuccess: (data) => {
      console.log("Forgot password email sent:", data);
    },
    onError: (error) => {
      console.error("Forgot password failed:", error);
    },
  });
};
