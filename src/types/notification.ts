import type { PaginationMeta } from "@/types/api";

export const NOTIFICATION_TYPES = [
    "TASK_ASSIGNED",
    "ISSUE_ASSIGNED",
    "DEADLINE_APPROACHING",
    "TASK_COMPLETED",
    "ISSUE_UPDATED",
    "TIMESHEET_SUBMITTED",
    "TIMESHEET_APPROVED",
    "SYSTEM",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface Notification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    payload: Record<string, unknown> | null;
    readAt: string | null;
    createdAt: string;
}

export interface PaginatedNotifications {
    data: Notification[];
    meta: PaginationMeta;
}

export interface NotificationQueryParams {
    page?: number;
    limit?: number;
    isRead?: boolean;
    type?: NotificationType;
}

export interface UnreadCountResponse {
    unreadCount: number;
}

export interface MarkAllReadResponse {
    updatedCount: number;
}

export interface DeleteReadResponse {
    deletedCount: number;
}

export interface DeleteNotificationResponse {
    success: boolean;
    message: string;
}

export interface CheckDeadlinesResponse {
    tasksChecked: number;
    milestonesChecked: number;
    notificationsCreated: number;
}
