"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import {
    NOTIFICATION_PAGE_LIMIT,
    NOTIFICATION_TYPE_OPTIONS,
} from "@/constants/notification";
import { notificationService } from "@/services/notification/notification-service";
import { useNotificationStore } from "@/store/notification.store";
import type {
    Notification,
    NotificationQueryParams,
    NotificationType,
} from "@/types/notification";
import { getApiErrorMessage } from "@/utils/api-error";
import { pluralize } from "@/utils/string";

const READ_FILTER_OPTIONS = [
    { value: "ALL", label: "All notifications" },
    { value: "UNREAD", label: "Unread only" },
    { value: "READ", label: "Read only" },
];

const TYPE_FILTER_OPTIONS = [
    { value: "ALL", label: "All types" },
    ...NOTIFICATION_TYPE_OPTIONS,
];

export function useNotifications() {
    const {
        notifications,
        setNotifications,
        meta,
        setMeta,
        unreadCount,
        setUnreadCount,
    } = useNotificationStore();

    const [dataState, setDataState] = useState({
        loading: true,
        error: "",
        tick: 0,
    });
    const [queryState, setQueryState] = useState({
        isReadFilter: "ALL",
        typeFilter: "ALL",
        page: 1,
    });
    const [actionState, setActionState] = useState({
        busyId: null as string | null,
        markingAll: false,
        deletingRead: false,
        checkingDeadlines: false,
        confirmDelete: null as Notification | null,
    });

    const appliedFilters = useMemo<NotificationQueryParams>(
        () => ({
            page: queryState.page,
            limit: NOTIFICATION_PAGE_LIMIT,
            ...(queryState.isReadFilter === "UNREAD"
                ? { isRead: false }
                : queryState.isReadFilter === "READ"
                  ? { isRead: true }
                  : {}),
            ...(queryState.typeFilter !== "ALL"
                ? { type: queryState.typeFilter as NotificationType }
                : {}),
        }),
        [queryState],
    );

    useEffect(() => {
        let active = true;

        Promise.all([
            notificationService.getNotifications(appliedFilters),
            notificationService.getUnreadCount(),
        ])
            .then(([listRes, countRes]) => {
                if (!active) return;
                setNotifications(listRes.data);
                setMeta(listRes.meta);
                setUnreadCount(countRes.unreadCount);
                setDataState((s) => ({ ...s, loading: false, error: "" }));
            })
            .catch((err) => {
                if (!active) return;
                setDataState((s) => ({
                    ...s,
                    loading: false,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load notifications.",
                    ),
                }));
            });

        return () => {
            active = false;
        };
    }, [
        appliedFilters,
        dataState.tick,
        setMeta,
        setNotifications,
        setUnreadCount,
    ]);

    const refresh = () =>
        setDataState((s) => ({ ...s, loading: true, tick: s.tick + 1 }));

    async function handleMarkAsRead(notification: Notification) {
        if (notification.readAt) return;
        setActionState((s) => ({ ...s, busyId: notification.id }));
        try {
            const updated = await notificationService.markAsRead(
                notification.id,
            );
            setNotifications((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item)),
            );
            setUnreadCount((prev) => Math.max(0, prev - 1));
        } catch (err) {
            toast.error(
                getApiErrorMessage(err, "Failed to mark notification as read."),
            );
        } finally {
            setActionState((s) => ({ ...s, busyId: null }));
        }
    }

    async function handleMarkAllAsRead() {
        if (unreadCount === 0) return;
        setActionState((s) => ({ ...s, markingAll: true }));
        try {
            const res = await notificationService.markAllAsRead();
            toast.success(
                `Marked ${res.updatedCount} ${pluralize(res.updatedCount, "notification")} as read.`,
            );
            refresh();
        } catch (err) {
            toast.error(
                getApiErrorMessage(err, "Failed to mark all as read."),
            );
        } finally {
            setActionState((s) => ({ ...s, markingAll: false }));
        }
    }

    async function handleDeleteAllRead() {
        setActionState((s) => ({ ...s, deletingRead: true }));
        try {
            const res = await notificationService.deleteAllRead();
            toast.success(
                `Deleted ${res.deletedCount} read ${pluralize(res.deletedCount, "notification")}.`,
            );
            refresh();
        } catch (err) {
            toast.error(
                getApiErrorMessage(err, "Failed to delete read notifications."),
            );
        } finally {
            setActionState((s) => ({ ...s, deletingRead: false }));
        }
    }

    async function handleConfirmDelete() {
        const target = actionState.confirmDelete;
        if (!target) return;
        setActionState((s) => ({ ...s, busyId: target.id }));
        try {
            const res = await notificationService.deleteNotification(target.id);
            toast.success(res.message || "Notification deleted.");
            setActionState((s) => ({ ...s, confirmDelete: null, busyId: null }));
            refresh();
        } catch (err) {
            setActionState((s) => ({ ...s, busyId: null }));
            toast.error(
                getApiErrorMessage(err, "Failed to delete notification."),
            );
        }
    }

    async function handleCheckDeadlines() {
        setActionState((s) => ({ ...s, checkingDeadlines: true }));
        try {
            const res = await notificationService.checkDeadlines();
            toast.success(
                `Checked ${res.tasksChecked} tasks & ${res.milestonesChecked} milestones (${res.notificationsCreated} new).`,
            );
            if (res.notificationsCreated > 0) {
                refresh();
            }
        } catch (err) {
            toast.error(
                getApiErrorMessage(err, "Failed to check deadlines."),
            );
        } finally {
            setActionState((s) => ({ ...s, checkingDeadlines: false }));
        }
    }

    const total = meta?.total ?? notifications.length;
    const summaryText = `Showing ${notifications.length} of ${total} ${pluralize(total, "notification")}`;

    return {
        notifications,
        meta,
        unreadCount,
        summaryText,
        dataState,
        queryState,
        actionState,
        options: {
            readFilters: READ_FILTER_OPTIONS,
            typeFilters: TYPE_FILTER_OPTIONS,
        },
        setPage: (page: number) => {
            setDataState((s) => ({ ...s, loading: true }));
            setQueryState((s) => ({ ...s, page }));
        },
        setFilter: <K extends keyof typeof queryState>(
            field: K,
            value: (typeof queryState)[K],
        ) => {
            setDataState((s) => ({ ...s, loading: true }));
            setQueryState((s) => ({ ...s, [field]: value, page: 1 }));
        },
        setConfirmDelete: (confirmDelete: Notification | null) =>
            setActionState((s) => ({ ...s, confirmDelete })),
        refresh,
        handleMarkAsRead,
        handleMarkAllAsRead,
        handleDeleteAllRead,
        handleConfirmDelete,
        handleCheckDeadlines,
    };
}
