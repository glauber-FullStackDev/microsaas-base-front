import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

// Types for Available Plans API
export interface AvailablePlan {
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

export interface AvailablePlansResponse {
  plans: AvailablePlan[];
}

export interface AvailablePlansError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

const getAvailablePlans = async (): Promise<AvailablePlansResponse> => {
  const response = await httpClient.get("/billing/plans");
  return response.data;
};

export const useGetAvailablePlans = (enabled: boolean = true) => {
  return useQuery<AvailablePlansResponse, AvailablePlansError>({
    queryKey: ["available-plans"],
    queryFn: getAvailablePlans,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes - plan information changes less frequently
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 401/403 (auth issues)
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });
};
