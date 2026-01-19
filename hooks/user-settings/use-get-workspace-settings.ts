import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { WorkspaceSettingsResponse, WorkspaceSettingsError } from "./types";

const getWorkspaceSettings = async (
  category: string
): Promise<WorkspaceSettingsResponse> => {
  const response = await httpClient.get(`/workspace-settings/${category}`);
  return response.data;
};

export const useGetWorkspaceSettings = (
  category: string,
  enabled: boolean = true
) => {
  return useQuery<WorkspaceSettingsResponse, WorkspaceSettingsError>({
    queryKey: ["workspace-settings", category],
    queryFn: () => getWorkspaceSettings(category),
    enabled,
    staleTime: 0, // Always consider data stale to ensure fresh data
    gcTime: 1 * 60 * 1000, // Keep in cache for 1 minute
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchOnMount: true, // Always refetch on mount
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 401/403 (auth issues)
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

// Hook for getting specific workspace setting field
export const useWorkspaceSettingField = <T = any>(
  category: string,
  fieldKey: string,
  defaultValue?: T
) => {
  const { data, ...query } = useGetWorkspaceSettings(category);

  const fieldValue = (data?.data?.[fieldKey] as T) ?? defaultValue;

  return {
    ...query,
    data: fieldValue,
    settings: data?.data, // Full settings object
  };
};
