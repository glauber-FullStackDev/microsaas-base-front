import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import type { CurrentPlan, AvailablePlan, PlanFeature } from "./types";

// Types for Upgrade Proportional API based on actual response
export interface UpgradeProportionalData {
  currentPlan: {
    id: string;
    key: string;
    name: string;
    description: string;
    priceCents: number;
    priceFormatted: string;
    currency: string;
    interval: string;
    isActive: boolean;
    features: Array<{
      key: string;
      name: string;
      description: string;
      maxValue: number;
      unit: string;
      category: string;
    }>;
  };
  targetPlan: {
    id: string;
    key: string;
    name: string;
    description: string;
    priceCents: number;
    priceFormatted: string;
    currency: string;
    interval: string;
    isActive: boolean;
    features: Array<{
      key: string;
      name: string;
      description: string;
      maxValue: number;
      unit: string;
      category: string;
    }>;
  };
  daysRemaining: number;
  totalDaysInPeriod: number;
  targetPlanPriceCents: number;
  proportionalPriceCents: number;
  proportionalPriceFormatted: string;
  periodPercentage: number;
}

export interface UpgradeProportionalResponse extends UpgradeProportionalData {}

export interface UpgradeProportionalError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

const getUpgradeProportional = async (
  targetPlanKey: string
): Promise<UpgradeProportionalResponse> => {
  const response = await httpClient.get(
    `/billing/upgrade/proportional/${targetPlanKey}`
  );
  return response.data;
};

/**
 * Hook to get upgrade proportional cost information
 * @param targetPlanKey - The key of the plan to upgrade to
 * @param enabled - Whether the query should be enabled (default: true)
 * @returns Query result with upgrade proportional data
 */
export function useGetUpgradeProportional(
  targetPlanKey: string | null,
  enabled: boolean = true
) {
  return useQuery<UpgradeProportionalResponse, UpgradeProportionalError>({
    queryKey: ["upgrade-proportional", targetPlanKey],
    queryFn: () => {
      if (!targetPlanKey) {
        throw new Error("Target plan key is required");
      }
      return getUpgradeProportional(targetPlanKey);
    },
    enabled: enabled && !!targetPlanKey,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 401/403 (auth issues)
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

/**
 * Helper hook to get specific field from upgrade proportional data
 * @param targetPlanKey - The key of the plan to upgrade to
 * @param field - The field to extract from the response
 * @param enabled - Whether the query should be enabled
 * @returns The specific field value
 */
export function useUpgradeProportionalField<
  K extends keyof UpgradeProportionalResponse
>(targetPlanKey: string | null, field: K, enabled: boolean = true) {
  const { data, ...rest } = useGetUpgradeProportional(targetPlanKey, enabled);

  const fieldValue = data?.[field];

  return {
    data: fieldValue,
    ...rest,
  };
}
