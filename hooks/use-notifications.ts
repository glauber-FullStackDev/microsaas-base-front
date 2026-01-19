import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/http-client";

export interface Notification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type: "INFO" | "ALERT" | "SYSTEM";
}

export interface NotificationResponse {
  notifications: Notification[];
  unreadCount: number;
}

export const useNotifications = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery<NotificationResponse>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await httpClient.get("/notifications");
      return response.data;
    },
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    retry: 3,
    staleTime: 0, // Sempre buscar dados frescos
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => httpClient.patch(`/notifications/${id}/read`),
    onMutate: async (id: string) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["notifications"] });

      // Snapshot the previous value
      const previousNotifications = queryClient.getQueryData<Notification[]>([
        "notifications",
      ]);

      // Optimistically update
      queryClient.setQueryData<Notification[]>(["notifications"], (old) =>
        old?.map((n) => (n.id === id ? { ...n, read: true } : n))
      );

      return { previousNotifications };
    },
    onError: (err, id, context) => {
      // Rollback on error
      queryClient.setQueryData(
        ["notifications"],
        context?.previousNotifications
      );
      console.error("Erro ao marcar notificação como lida:", err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => httpClient.patch("/notifications/mark-all-read"),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["notifications"] });

      const previousNotifications = queryClient.getQueryData<Notification[]>([
        "notifications",
      ]);

      queryClient.setQueryData<Notification[]>(["notifications"], (old) =>
        old?.map((n) => ({ ...n, read: true }))
      );

      return { previousNotifications };
    },
    onError: (err, _, context) => {
      queryClient.setQueryData(
        ["notifications"],
        context?.previousNotifications
      );
      console.error("Erro ao marcar todas as notificações como lidas:", err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  return {
    notifications: data!,
    isLoading,
    isError: !!error,
    markAsRead: markAsReadMutation.mutate,
    markAllAsRead: markAllAsReadMutation.mutate,
    refresh: refetch,
  };
};
