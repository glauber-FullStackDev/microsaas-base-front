import { useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

// Types for Plan Cancellation API
export interface CancelPlanRequest {
  reason?: string;
  feedback?: string;
}

export interface CancelPlanResponse {
  success: boolean;
  message: string;
  freeReactivationDate?: string; // ISO string date when free plan will be reactivated
  currentPlanEndsAt?: string; // ISO string date when current plan ends
}

export interface CancelPlanError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

const cancelPlan = async (
  data: CancelPlanRequest
): Promise<CancelPlanResponse> => {
  const response = await httpClient.delete("/payments/subscription");
  return response.data;
};

export const useCancelPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<CancelPlanResponse, CancelPlanError, CancelPlanRequest>({
    mutationFn: cancelPlan,
    onSuccess: () => {
      // Invalidate related queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["currentPlan"] });
      queryClient.invalidateQueries({ queryKey: ["billingDashboard"] });
      queryClient.invalidateQueries({ queryKey: ["currentWorkspace"] });
    },
    onError: (error) => {
      console.error("Failed to cancel plan:", error);
    },
  });
};
