import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "owner" | "OWNER" | "MEMBER" | "VIEWER";
  created_at: string;
  updated_at: string;
}

interface WorkspaceMembersResponse {
  members: TeamMember[];
  total: number;
  meta: {
    total: number;
    used_seats: number;
    available_seats: number;
  };
}

export const useGetWorkspaceMembers = (enabled = true) => {
  return useQuery<WorkspaceMembersResponse>({
    queryKey: ["workspace-members"],
    queryFn: async () => {
      const response = await httpClient.get("/accounts/current/members");
      return response.data;
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
