"use client";

import Link from "next/link";
import {
    Bell,
    BellRing,
    Check,
    CheckCheck,
    Clock3,
    ExternalLink,
    Trash2,
} from "lucide-react";

import Select from "@/components/forms/select";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState, { LoadingState } from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import ListToolbar from "@/components/ui/list-toolbar";
import PageHeader from "@/components/ui/page-header";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatNotificationType,
    getNotificationHref,
    getNotificationTypeStyle,
} from "@/constants/notification";
import { useNotifications } from "@/features/notifications/hooks/use-notification";
import { formatDateTime } from "@/utils/date";

export default function NotificationsPage() {
    const {
        notifications,
        meta,
        unreadCount,
        summaryText,
        dataState,
        queryState,
        actionState,
        options,
        ...actions
    } = useNotifications();

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <PageHeader
                title="Notifications"
                description={
                    unreadCount > 0
                        ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`
                        : "You are all caught up."
                }
                actions={
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            loading={actionState.checkingDeadlines}
                            onClick={() => void actions.handleCheckDeadlines()}
                            leftIcon={<Clock3 size={15} />}
                        >
                            Check deadlines
                        </Button>
                        {unreadCount > 0 && (
                            <Button
                                variant="outline"
                                size="sm"
                                loading={actionState.markingAll}
                                onClick={() =>
                                    void actions.handleMarkAllAsRead()
                                }
                                leftIcon={<CheckCheck size={15} />}
                            >
                                Mark all read
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            loading={actionState.deletingRead}
                            onClick={() => void actions.handleDeleteAllRead()}
                            leftIcon={<Trash2 size={15} />}
                        >
                            Clear read
                        </Button>
                    </div>
                }
            />

            <Alert message={dataState.error} />

            <FilterBar>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
                    <Select
                        size="sm"
                        aria-label="Filter by read status"
                        value={queryState.isReadFilter}
                        onChange={(e) =>
                            actions.setFilter("isReadFilter", e.target.value)
                        }
                        options={options.readFilters}
                        containerClassName="lg:w-48"
                    />
                    <Select
                        size="sm"
                        aria-label="Filter by type"
                        value={queryState.typeFilter}
                        onChange={(e) =>
                            actions.setFilter("typeFilter", e.target.value)
                        }
                        options={options.typeFilters}
                        containerClassName="lg:w-52"
                    />
                </div>
            </FilterBar>

            <ListToolbar
                summary={summaryText}
                onRefresh={actions.refresh}
                loading={dataState.loading}
            />

            {dataState.loading ? (
                <LoadingState label="Loading notifications..." />
            ) : notifications.length === 0 ? (
                <EmptyState
                    icon={<Bell className="h-9 w-9 text-slate-300" />}
                    title="No notifications"
                    description="Notifications for task assignments, deadlines, and timesheets will appear here."
                />
            ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-xs">
                    {notifications.map((item) => {
                        const isUnread = !item.readAt;
                        const href = getNotificationHref(item);
                        const busy = actionState.busyId === item.id;

                        return (
                            <div
                                key={item.id}
                                className={`flex flex-col justify-between gap-3 p-4 transition sm:flex-row sm:items-start ${
                                    isUnread ? "bg-indigo-50/35" : "bg-white"
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div
                                        className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                            isUnread
                                                ? "bg-indigo-100 text-indigo-700"
                                                : "bg-slate-100 text-slate-500"
                                        }`}
                                    >
                                        {isUnread ? (
                                            <BellRing size={15} />
                                        ) : (
                                            <Bell size={15} />
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {isUnread && (
                                                <span
                                                    className="h-2 w-2 rounded-full bg-indigo-600"
                                                    aria-label="Unread"
                                                />
                                            )}
                                            <p className="text-sm font-semibold text-slate-900">
                                                {item.title}
                                            </p>
                                            <StatusBadge
                                                label={formatNotificationType(
                                                    item.type,
                                                )}
                                                styleClass={getNotificationTypeStyle(
                                                    item.type,
                                                )}
                                                size="sm"
                                            />
                                        </div>

                                        <p className="text-sm text-slate-600">
                                            {item.message}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                            <span>
                                                {formatDateTime(item.createdAt)}
                                            </span>
                                            {href && (
                                                <Link
                                                    href={href}
                                                    onClick={() => {
                                                        if (isUnread) {
                                                            void actions.handleMarkAsRead(
                                                                item,
                                                            );
                                                        }
                                                    }}
                                                    className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                                                >
                                                    View details
                                                    <ExternalLink size={12} />
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                                    {isUnread && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={busy}
                                            onClick={() =>
                                                void actions.handleMarkAsRead(
                                                    item,
                                                )
                                            }
                                            leftIcon={<Check size={14} />}
                                        >
                                            Mark read
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={busy}
                                        onClick={() =>
                                            actions.setConfirmDelete(item)
                                        }
                                        aria-label="Delete notification"
                                        className="text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                    >
                                        <Trash2 size={15} />
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <Pagination
                meta={meta}
                page={queryState.page}
                loading={dataState.loading}
                onPageChange={actions.setPage}
            />

            <ConfirmModal
                open={Boolean(actionState.confirmDelete)}
                onClose={() => actions.setConfirmDelete(null)}
                onConfirm={() => void actions.handleConfirmDelete()}
                title="Delete notification"
                message="Are you sure you want to delete this notification?"
                confirmText="Delete"
                loading={Boolean(actionState.busyId)}
            />
        </div>
    );
}
