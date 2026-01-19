import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

interface PendingInvite {
  id: string;
  email: string;
  role: "OWNER" | "MEMBER" | "VIEWER";
  createdAt: string;
  expiresAt: string;
  status: "pending" | "accepted" | "expired";
  workspace_id?: string;
}

type PendingInvitesResponse = PendingInvite[];

export const useGetPendingInvites = (enabled = true) => {
  return useQuery<PendingInvitesResponse>({
    queryKey: ["pending-invites"],
    queryFn: async () => {
      const response = await httpClient.get("/invites");
      return response.data;
    },
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });
};
