import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

// Types for Current Plan API
export interface CurrentPlan {
  id: string;
  key: string;
  name: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  currency: string;
  interval: string;
  isActive: boolean;
}

export interface CurrentPlanResponse {
  plan: CurrentPlan;
  isActive: boolean;
}

export interface CurrentPlanError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

const getCurrentPlan = async (): Promise<CurrentPlanResponse> => {
  const response = await httpClient.get("/billing/plan");
  return response.data;
};

export const useGetCurrentPlan = (enabled: boolean = true) => {
  return useQuery<CurrentPlanResponse, CurrentPlanError>({
    queryKey: ["current-plan"],
    queryFn: getCurrentPlan,
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes - billing data changes less frequently
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 401/403 (auth issues)
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });
};
