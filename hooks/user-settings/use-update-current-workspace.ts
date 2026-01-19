import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { WorkspaceResponse, WorkspaceError } from "./types";

interface UpdateCurrentWorkspaceRequest {
  name?: string;
  slug?: string;
  description?: string;
}

const updateCurrentWorkspace = async (
  data: UpdateCurrentWorkspaceRequest
): Promise<WorkspaceResponse> => {
  const response = await httpClient.put("/accounts/current/workspace", data);
  return response.data;
};

export const useUpdateCurrentWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation<
    WorkspaceResponse,
    WorkspaceError,
    UpdateCurrentWorkspaceRequest
  >({
    mutationKey: ["update-current-workspace"],
    mutationFn: updateCurrentWorkspace,
    onSuccess: (data) => {
      // Update the current workspace cache with new data
      queryClient.setQueryData(["current-workspace"], data);

      // Optionally invalidate to ensure fresh data
      queryClient.invalidateQueries({
        queryKey: ["current-workspace"],
      });
    },
    onError: (error) => {
      console.error("Failed to update workspace:", error);
    },
  });
};
