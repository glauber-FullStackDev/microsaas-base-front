import { useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  email: string;
}

interface ResetPasswordResponse {
  message: string;
  success: boolean;
}

interface ResetPasswordError {
  message: string;
  errors?: Array<{
    code: string;
    expected: string;
    received: string;
    path: string[];
  }>;
}

const resetPassword = async (
  data: ResetPasswordRequest
): Promise<ResetPasswordResponse> => {
  const response = await httpClient.post("/auth/reset-password", data);
  return response.data;
};

export const useResetPassword = () => {
  return useMutation<
    ResetPasswordResponse,
    ResetPasswordError,
    ResetPasswordRequest
  >({
    mutationFn: resetPassword,
    onSuccess: (data) => {
      console.log("Password reset successful:", data);
    },
    onError: (error) => {
      console.error("Password reset failed:", error);
    },
  });
};
