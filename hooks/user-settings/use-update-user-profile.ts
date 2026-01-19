import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { UserProfileResponse, UserProfileError } from "./types";

interface UpdateUserProfileParams {
  name?: string;
  avatarUrl?: string;
}

const updateUserProfile = async (
  data: UpdateUserProfileParams
): Promise<UserProfileResponse> => {
  const response = await httpClient.put("/user-settings/profile", data);
  return response.data;
};

export const useUpdateUserProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UserProfileResponse,
    UserProfileError,
    UpdateUserProfileParams
  >({
    mutationFn: updateUserProfile,
    onSuccess: (data) => {
      // Invalidate and refetch the user profile
      queryClient.invalidateQueries({
        queryKey: ["user-profile"],
      });

      // Optionally update the cache immediately with optimistic update
      queryClient.setQueryData(
        ["user-profile"],
        (oldData: UserProfileResponse | undefined) => {
          if (!oldData) return data;

          return {
            ...oldData,
            data: {
              ...oldData.data,
              ...data.data,
            },
          };
        }
      );
    },
    onError: (error) => {
      console.error("Failed to update user profile:", error);
    },
  });
};
