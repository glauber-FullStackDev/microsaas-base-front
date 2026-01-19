import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";
import { UserProfileResponse, UserProfileError } from "./types";

const getUserProfile = async (): Promise<UserProfileResponse> => {
  const response = await httpClient.get("/user-settings/profile");
  return response.data;
};

export const useGetUserProfile = (enabled: boolean = true) => {
  return useQuery<UserProfileResponse, UserProfileError>({
    queryKey: ["user-profile"],
    queryFn: getUserProfile,
    enabled,
    staleTime: 10 * 60 * 1000, // 10 minutes - profile data changes less frequently
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 401/403 (auth issues)
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

// Hook for getting specific user profile field
export const useUserProfileField = <T = any>(
  fieldKey: keyof UserProfileResponse["data"],
  defaultValue?: T
) => {
  const { data, ...query } = useGetUserProfile();

  const fieldValue = (data?.data?.[fieldKey] as T) ?? defaultValue;

  return {
    ...query,
    data: fieldValue,
    profile: data?.data, // Full profile object
  };
};
