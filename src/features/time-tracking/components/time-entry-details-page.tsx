"use client";

import Link from "next/link";
import {
    AlertTriangle,
    ArrowLeft,
    CalendarDays,
    Clock3,
    History,
    RotateCcw,
    Send,
    Trash2,
    UserRound,
} from "lucide-react";

import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState, {
    LoadingState,
    NotFoundState,
} from "@/components/ui/empty-state";
import InfoItem from "@/components/ui/info-item";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatTimesheetLabel,
    getTimesheetStatusStyle,
} from "@/constants/time-tracking";
import { useTimeEntryDetails } from "@/features/time-tracking/hooks/use-timetracking";
import { formatDate, formatDateTime } from "@/utils/date";

export default function TimeEntryDetailsPage({
    entryId,
}: {
    entryId: string;
}) {
    const {
        currentUser,
        entry,
        canModify,
        detailsState,
        actionState,
        ...actions
    } = useTimeEntryDetails(entryId);

    if (detailsState.loading) {
        return <LoadingState label="Loading time entry..." />;
    }

    if (!entry) {
        return (
            <NotFoundState
                message={detailsState.error || "Time entry could not be found."}
                backHref="/time-tracking"
                backLabel="Back to time tracking"
            />
        );
    }

    const canRecall =
        currentUser?.id === entry.userId && entry.status === "SUBMITTED";

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <div>
                <Link
                    href="/time-tracking"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
                >
                    <ArrowLeft size={16} />
                    Back to time tracking
                </Link>

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                {entry.task.title}
                            </h1>
                            <StatusBadge
                                label={formatTimesheetLabel(entry.status)}
                                styleClass={getTimesheetStatusStyle(
                                    entry.status,
                                )}
                            />
                        </div>
                        <Link
                            href={`/projects/${entry.task.project.id}`}
                            className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
                        >
                            {entry.task.project.name}
                        </Link>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {canModify && (
                            <Button
                                size="sm"
                                loading={actionState.mutating}
                                onClick={() => void actions.handleSubmit()}
                                leftIcon={<Send size={15} />}
                            >
                                Submit for review
                            </Button>
                        )}
                        {canRecall && (
                            <Button
                                variant="outline"
                                size="sm"
                                loading={actionState.mutating}
                                onClick={() => void actions.handleRecall()}
                                leftIcon={<RotateCcw size={15} />}
                            >
                                Recall to draft
                            </Button>
                        )}
                        {canModify && (
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={() =>
                                    actions.setIsDeleteConfirmOpen(true)
                                }
                                leftIcon={<Trash2 size={15} />}
                            >
                                Delete
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {entry.rejectionReason && (
                <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    <AlertTriangle
                        size={18}
                        className="mt-0.5 shrink-0 text-rose-600"
                    />
                    <div>
                        <p className="font-semibold">Entry Rejected</p>
                        <p className="mt-0.5 text-rose-700">
                            {entry.rejectionReason}
                        </p>
                    </div>
                </div>
            )}

            <section className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    icon={<Clock3 size={18} />}
                    label="Hours Logged"
                    value={`${entry.hours}h`}
                />
                <StatCard
                    icon={<CalendarDays size={18} />}
                    label="Work Date"
                    value={formatDate(entry.workDate)}
                />
                <StatCard
                    icon={<UserRound size={18} />}
                    label="Logged By"
                    value={entry.user.name}
                />
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                    Entry Details
                </h2>
                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {entry.notes || "No notes provided."}
                </p>
                <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <InfoItem
                        label="Created"
                        value={formatDateTime(entry.createdAt)}
                    />
                    <InfoItem
                        label="Last updated"
                        value={formatDateTime(entry.updatedAt)}
                    />
                    {entry.submittedAt && (
                        <InfoItem
                            label="Submitted at"
                            value={formatDateTime(entry.submittedAt)}
                        />
                    )}
                    {entry.approvedAt && (
                        <InfoItem
                            label="Approved at"
                            value={formatDateTime(entry.approvedAt)}
                        />
                    )}
                </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-100 px-5 py-4">
                    <h2 className="font-semibold text-slate-900">
                        Audit Trail
                    </h2>
                </div>

                {detailsState.auditError ? (
                    <div className="p-5">
                        <Alert message={detailsState.auditError} />
                    </div>
                ) : detailsState.auditTrail.length === 0 ? (
                    <div className="p-5">
                        <EmptyState
                            icon={
                                <History className="h-8 w-8 text-slate-300" />
                            }
                            title="No audit records"
                            description="Actions on this time entry will appear here."
                        />
                    </div>
                ) : (
                    <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                        {detailsState.auditTrail.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                            >
                                <div>
                                    <p className="text-sm font-medium text-slate-900">
                                        {formatTimesheetLabel(item.action)}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        By {item.user.name} ({item.user.email})
                                    </p>
                                </div>
                                <span className="text-xs text-slate-400">
                                    {formatDateTime(item.createdAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <ConfirmModal
                open={actionState.isDeleteConfirmOpen}
                onClose={() => actions.setIsDeleteConfirmOpen(false)}
                onConfirm={() => void actions.handleDelete()}
                title="Delete time entry"
                message="Are you sure you want to delete this time entry? This action cannot be undone."
                confirmText="Delete"
                loading={actionState.deleting}
            />
        </div>
    );
}
