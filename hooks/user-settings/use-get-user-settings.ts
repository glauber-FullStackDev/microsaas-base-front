import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { UserSettingsResponse, UserSettingsError } from "./types";

const getUserSettings = async (
  category: string
): Promise<UserSettingsResponse> => {
  const response = await httpClient.get(`/user-settings/${category}`);
  return response.data;
};

export const useGetUserSettings = (
  category: string,
  enabled: boolean = true
) => {
  return useQuery<UserSettingsResponse, UserSettingsError>({
    queryKey: ["user-settings", category],
    queryFn: () => getUserSettings(category),
    enabled: enabled && !!category,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 404 (category not found) or 401/403 (auth issues)
      if (
        error?.response?.status === 404 ||
        error?.response?.status === 401 ||
        error?.response?.status === 403
      ) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

// Hook for getting specific setting value from category
export const useGetUserSetting = (
  category: string,
  settingKey: string,
  defaultValue?: any
) => {
  const { data, ...query } = useGetUserSettings(category);

  const settingValue = data?.data?.[settingKey] ?? defaultValue;

  return {
    ...query,
    data: settingValue,
    settings: data?.data, // Full settings object for the category
  };
};
