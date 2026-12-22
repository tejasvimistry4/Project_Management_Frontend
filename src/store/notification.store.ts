import type { PaginationMeta } from "@/types/api";
import type { Notification } from "@/types/notification";
import { createResourceStore } from "@/utils/store";

interface NotificationData {
    notifications: Notification[];
    meta: PaginationMeta | null;
    unreadCount: number;
}

export const useNotificationStore = createResourceStore<NotificationData>({
    notifications: [],
    meta: null,
    unreadCount: 0,
});
