import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

// Types for Billing Dashboard API
export interface BillingPlan {
  id: string;
  key: string;
  name: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  currency: string;
  interval: string;
  isActive: boolean;
  renewalDays: number;
}

export interface BillingQuota {
  key: string;
  displayName: string;
  category: string;
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  label: string;
  unit: string;
}

export interface BillingUsage {
  quotas: BillingQuota[];
}

export interface BillingDashboardData {
  currentPlan: BillingPlan;
  isActive: boolean;
  usage: BillingUsage;
}

export interface BillingDashboardResponse {
  success?: boolean;
  data?: BillingDashboardData;
  currentPlan: BillingPlan;
  isActive: boolean;
  usage: BillingUsage;
}

export interface BillingError {
  message: string;
  statusCode?: number;
  errors?: Array<{
    code: string;
    expected: string[];
    received: string;
    path: string[];
  }>;
}

const getBillingDashboard = async (): Promise<BillingDashboardResponse> => {
  const response = await httpClient.get("/billing/dashboard");
  return response.data;
};

export const useGetBillingDashboard = (enabled: boolean = true) => {
  return useQuery<BillingDashboardResponse, BillingError>({
    queryKey: ["billing-dashboard"],
    queryFn: getBillingDashboard,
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

// Hook for getting specific billing field
export const useBillingField = <T = any>(
  fieldKey: keyof BillingDashboardResponse,
  defaultValue?: T
) => {
  const { data, ...query } = useGetBillingDashboard();

  const fieldValue = (data?.[fieldKey] as T) ?? defaultValue;

  return {
    ...query,
    data: fieldValue,
    billingData: data, // Full billing object
  };
};

// Hook for getting specific quota information
export const useBillingQuota = (quotaKey: string) => {
  const { data, ...query } = useGetBillingDashboard();

  const quota = data?.usage?.quotas?.find((q) => q.key === quotaKey);

  return {
    ...query,
    data: quota,
    billingData: data, // Full billing object
  };
};
