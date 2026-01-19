import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import {
  WorkspaceSettingsResponse,
  WorkspaceSettingsError,
  UpdateWorkspaceSettingsRequest,
} from "./types";

interface UpdateWorkspaceSettingsParams {
  category: string;
  settings: UpdateWorkspaceSettingsRequest;
}

const updateWorkspaceSettings = async ({
  category,
  settings,
}: UpdateWorkspaceSettingsParams): Promise<WorkspaceSettingsResponse> => {
  const response = await httpClient.put(
    `/workspace-settings/${category}`,
    settings
  );
  return response.data;
};

export const useUpdateWorkspaceSettings = () => {
  const queryClient = useQueryClient();

  return useMutation<
    WorkspaceSettingsResponse,
    WorkspaceSettingsError,
    UpdateWorkspaceSettingsParams
  >({
    mutationFn: updateWorkspaceSettings,
    onSuccess: (data, variables) => {
      // Invalidate and refetch workspace-settings queries
      queryClient.invalidateQueries({
        queryKey: ["workspace-settings", variables.category],
      });

      // Force refetch to ensure we have the latest data
      queryClient.refetchQueries({
        queryKey: ["workspace-settings", variables.category],
      });
    },
    onError: (error, variables) => {
      console.error(
        `Failed to update workspace settings for category "${variables.category}":`,
        error
      );
    },
  });
};

// Convenience hook for updating a single workspace setting
export const useUpdateWorkspaceSetting = () => {
  const updateSettings = useUpdateWorkspaceSettings();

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
