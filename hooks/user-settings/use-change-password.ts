import { useMutation } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

interface ChangePasswordParams {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

interface ChangePasswordError {
  message: string;
  statusCode: number;
}

const changePassword = async (
  data: ChangePasswordParams
): Promise<ChangePasswordResponse> => {
  const response = await httpClient.put("auth/change-password", data);
  return response.data;
};

export const useChangePassword = () => {
  return useMutation<
    ChangePasswordResponse,
    ChangePasswordError,
    ChangePasswordParams
  >({
    mutationFn: changePassword,
    onSuccess: (data) => {
      console.log("Password changed successfully:", data.message);
    },
    onError: (error) => {
      console.error("Failed to change password:", error.message);
    },
  });
};
