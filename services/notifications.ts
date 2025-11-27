import apiClient from "./api";
import type { Notification } from "@/lib/types";
import { handleApiError } from "@/lib/errors";

export const notificationService = {
  getMyNotifications: async (): Promise<Notification[]> => {
    try {
      const response = await apiClient.get<Notification[]>("/partner/notifications");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  markAsRead: async (id: string): Promise<void> => {
    try {
      await apiClient.post(`/partner/notifications/${id}/mark-as-read`);
    } catch (error) {
      throw handleApiError(error);
    }
  },
};