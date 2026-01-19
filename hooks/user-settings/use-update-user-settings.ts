import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import {
  UserSettingsResponse,
  UserSettingsError,
  UpdateUserSettingsRequest,
} from "./types";

interface UpdateUserSettingsParams {
  category: string;
  settings: UpdateUserSettingsRequest;
}

const updateUserSettings = async ({
  category,
  settings,
}: UpdateUserSettingsParams): Promise<UserSettingsResponse> => {
  const response = await httpClient.put(`/user-settings/${category}`, settings);
  return response.data;
};

export const useUpdateUserSettings = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UserSettingsResponse,
    UserSettingsError,
    UpdateUserSettingsParams
  >({
    mutationFn: updateUserSettings,
    onSuccess: (data, variables) => {
      // Invalidate and refetch both user-settings and workspace-settings
      queryClient.invalidateQueries({
        queryKey: ["user-settings", variables.category],
      });

      // Also invalidate workspace settings if the category is workspace
      if (variables.category === "workspace") {
        queryClient.invalidateQueries({
          queryKey: ["workspace-settings", variables.category],
        });
      }

      // Force refetch to ensure we have the latest data
      queryClient.refetchQueries({
        queryKey: ["user-settings", variables.category],
      });

      if (variables.category === "workspace") {
        queryClient.refetchQueries({
          queryKey: ["workspace-settings", variables.category],
        });
      }
    },
    onError: (error, variables) => {
      console.error(
        `Failed to update settings for category "${variables.category}":`,
        error
      );
    },
  });
};

// Convenience hook for updating a single setting
export const useUpdateUserSetting = () => {
  const updateSettings = useUpdateUserSettings();

  const updateSetting = (category: string, key: string, value: any) => {
    return updateSettings.mutate({
      category,
      settings: { [key]: value },
    });
  };

  const updateSettingAsync = async (
    category: string,
    key: string,
    value: any
  ) => {
    return updateSettings.mutateAsync({
      category,
      settings: { [key]: value },
    });
  };

  return {
    ...updateSettings,
    updateSetting,
    updateSettingAsync,
  };
};
