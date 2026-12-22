import api from "@/services/api/axios";
import type {
    CheckDeadlinesResponse,
    DeleteNotificationResponse,
    DeleteReadResponse,
    MarkAllReadResponse,
    Notification,
    NotificationQueryParams,
    PaginatedNotifications,
    UnreadCountResponse,
} from "@/types/notification";

export const notificationService = {
    async getNotifications(
        params: NotificationQueryParams = {},
    ): Promise<PaginatedNotifications> {
        const response = await api.get<PaginatedNotifications>(
            "/notifications",
            { params },
        );
        return response.data;
    },

    async getUnreadCount(): Promise<UnreadCountResponse> {
        const response = await api.get<UnreadCountResponse>(
            "/notifications/unread-count",
        );
        return response.data;
    },

    async markAllAsRead(): Promise<MarkAllReadResponse> {
        const response = await api.patch<MarkAllReadResponse>(
            "/notifications/read-all",
        );
        return response.data;
    },

    async markAsRead(id: string): Promise<Notification> {
        const response = await api.patch<Notification>(
            `/notifications/${id}/read`,
        );
        return response.data;
    },

    async deleteAllRead(): Promise<DeleteReadResponse> {
        const response =
            await api.delete<DeleteReadResponse>("/notifications/read");
        return response.data;
    },

    async deleteNotification(id: string): Promise<DeleteNotificationResponse> {
        const response = await api.delete<DeleteNotificationResponse>(
            `/notifications/${id}`,
        );
        return response.data;
    },

    async checkDeadlines(): Promise<CheckDeadlinesResponse> {
        const response = await api.post<CheckDeadlinesResponse>(
            "/notifications/check-deadlines",
        );
        return response.data;
    },
};
