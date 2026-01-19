import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { WorkspaceResponse, WorkspaceError } from "./types";

const getCurrentWorkspace = async (): Promise<WorkspaceResponse> => {
  const response = await httpClient.get("/accounts/current/workspace");
  return response.data;
};

export const useGetCurrentWorkspace = (enabled: boolean = true) => {
  return useQuery<WorkspaceResponse, WorkspaceError>({
    queryKey: ["current-workspace"],
    queryFn: getCurrentWorkspace,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes - workspace data changes occasionally
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 401/403 (auth issues)
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

// Hook for getting specific workspace field
export const useCurrentWorkspaceField = <T = any>(
  fieldKey: keyof WorkspaceResponse["account"],
  defaultValue?: T
) => {
  const { data, ...query } = useGetCurrentWorkspace();

  const fieldValue = (data?.account?.[fieldKey] as T) ?? defaultValue;

  return {
    ...query,
    data: fieldValue,
    workspace: data?.account, // Full workspace object
  };
};
