import { getStyleFromMap, toSelectOptions } from "@/constants/issue";
import {
    NOTIFICATION_TYPES,
    type Notification,
    type NotificationType,
} from "@/types/notification";

export const NOTIFICATION_PAGE_LIMIT = 20;

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
    TASK_ASSIGNED: "Task Assigned",
    ISSUE_ASSIGNED: "Issue Assigned",
    DEADLINE_APPROACHING: "Deadline Approaching",
    TASK_COMPLETED: "Task Completed",
    ISSUE_UPDATED: "Issue Updated",
    TIMESHEET_SUBMITTED: "Timesheet Submitted",
    TIMESHEET_APPROVED: "Timesheet Approved",
    SYSTEM: "System",
};

export const NOTIFICATION_TYPE_STYLES: Record<NotificationType, string> = {
    TASK_ASSIGNED: "bg-indigo-100 text-indigo-700",
    ISSUE_ASSIGNED: "bg-orange-100 text-orange-700",
    DEADLINE_APPROACHING: "bg-rose-100 text-rose-700",
    TASK_COMPLETED: "bg-emerald-100 text-emerald-700",
    ISSUE_UPDATED: "bg-amber-100 text-amber-800",
    TIMESHEET_SUBMITTED: "bg-sky-100 text-sky-700",
    TIMESHEET_APPROVED: "bg-emerald-100 text-emerald-700",
    SYSTEM: "bg-slate-100 text-slate-700",
};

export const NOTIFICATION_TYPE_OPTIONS = toSelectOptions(
    NOTIFICATION_TYPES,
    NOTIFICATION_TYPE_LABELS,
);

export function formatNotificationType(type: string): string {
    return (
        NOTIFICATION_TYPE_LABELS[type as NotificationType] ??
        type.replaceAll("_", " ")
    );
}

export function getNotificationTypeStyle(type: string): string {
    return getStyleFromMap(NOTIFICATION_TYPE_STYLES, type);
}

export function getNotificationHref(
    notification: Notification,
): string | null {
    const payload = notification.payload;
    if (!payload) return null;

    if (typeof payload.taskId === "string") return `/tasks/${payload.taskId}`;
    if (typeof payload.issueId === "string")
        return `/issues/${payload.issueId}`;
    if (typeof payload.milestoneId === "string")
        return `/milestones/${payload.milestoneId}`;
    if (typeof payload.timeEntryId === "string")
        return `/time-tracking/${payload.timeEntryId}`;
    if (typeof payload.projectId === "string")
        return `/projects/${payload.projectId}`;
    return null;
}
