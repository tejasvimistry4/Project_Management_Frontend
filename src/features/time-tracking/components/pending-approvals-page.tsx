"use client";

import { CalendarDays, CheckCircle2, XCircle } from "lucide-react";

import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import Table, { TableTitleCell } from "@/components/tables/table";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatTimesheetLabel,
    getTimesheetStatusStyle,
} from "@/constants/time-tracking";
import { TimeTrackingNav } from "@/features/time-tracking/components/time-tracking-page";
import { usePendingApprovals } from "@/features/time-tracking/hooks/use-timetracking";
import { formatDate } from "@/utils/date";

export default function PendingApprovalsPage() {
    const {
        pendingApprovals,
        pendingMeta,
        state,
        reviewModal,
        projectOptions,
        ...actions
    } = usePendingApprovals();

    const allSelected =
        pendingApprovals.length > 0 &&
        state.selectedIds.length === pendingApprovals.length;

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Pending Approvals"
                description="Review submitted time entries from your team and approve or reject them."
                actions={
                    state.selectedIds.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            <Button
                                size="sm"
                                onClick={() =>
                                    actions.openReviewModal(
                                        "approve",
                                        state.selectedIds,
                                    )
                                }
                                leftIcon={<CheckCircle2 size={15} />}
                            >
                                Approve ({state.selectedIds.length})
                            </Button>
                            <Button
                                size="sm"
                                variant="danger"
                                onClick={() =>
                                    actions.openReviewModal(
                                        "reject",
                                        state.selectedIds,
                                    )
                                }
                                leftIcon={<XCircle size={15} />}
                            >
                                Reject ({state.selectedIds.length})
                            </Button>
                        </div>
                    ) : undefined
                }
            />

            <TimeTrackingNav />

            <Alert message={state.error} />

            <FilterBar>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Select
                        size="sm"
                        aria-label="Filter by project"
                        value={state.projectFilter}
                        onChange={(e) =>
                            actions.setProjectFilter(e.target.value)
                        }
                        options={projectOptions}
                        containerClassName="w-56"
                    />

                    {pendingApprovals.length > 0 && (
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                            <input
                                type="checkbox"
                                checked={allSelected}
                                onChange={actions.toggleSelectAll}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            Select all on page
                        </label>
                    )}
                </div>
            </FilterBar>

            <Table
                data={pendingApprovals}
                getRowKey={(entry) => entry.id}
                loading={state.loading}
                columns={[
                    {
                        key: "select",
                        header: "",
                        render: (entry) => (
                            <input
                                type="checkbox"
                                checked={state.selectedIds.includes(entry.id)}
                                onChange={() => actions.toggleSelect(entry.id)}
                                aria-label={`Select ${entry.task.title}`}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                        ),
                    },
                    {
                        key: "task",
                        header: "Task / Member",
                        render: (entry) => (
                            <TableTitleCell
                                title={entry.task.title}
                                description={`${entry.user.name} · ${entry.task.project.name}`}
                                href={`/time-tracking/${entry.id}`}
                            />
                        ),
                    },
                    {
                        key: "workDate",
                        header: "Work Date",
                        nowrap: true,
                        render: (entry) => (
                            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                                <CalendarDays
                                    size={14}
                                    className="text-slate-400"
                                />
                                {formatDate(entry.workDate)}
                            </span>
                        ),
                    },
                    {
                        key: "notes",
                        header: "Notes",
                        render: (entry) => (
                            <span className="line-clamp-1 max-w-xs text-sm text-slate-600">
                                {entry.notes || "—"}
                            </span>
                        ),
                    },
                    {
                        key: "hours",
                        header: "Hours",
                        numeric: true,
                        render: (entry) => (
                            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
                                {entry.hours}h
                            </span>
                        ),
                    },
                    {
                        key: "status",
                        header: "Status",
                        render: (entry) => (
                            <StatusBadge
                                label={formatTimesheetLabel(entry.status)}
                                styleClass={getTimesheetStatusStyle(
                                    entry.status,
                                )}
                                size="sm"
                            />
                        ),
                    },
                    {
                        key: "actions",
                        header: "Review",
                        align: "right",
                        render: (entry) => (
                            <div className="flex justify-end gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        actions.openReviewModal("approve", [
                                            entry.id,
                                        ])
                                    }
                                    leftIcon={<CheckCircle2 size={14} />}
                                >
                                    Approve
                                </Button>
                                <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() =>
                                        actions.openReviewModal("reject", [
                                            entry.id,
                                        ])
                                    }
                                    leftIcon={<XCircle size={14} />}
                                >
                                    Reject
                                </Button>
                            </div>
                        ),
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={
                            <CheckCircle2 className="h-9 w-9 text-slate-300" />
                        }
                        title="No pending approvals"
                        description="All submitted time entries have been reviewed."
                    />
                }
            />

            <Pagination
                meta={pendingMeta}
                page={state.page}
                loading={state.loading}
                onPageChange={actions.setPage}
            />

            <Modal
                isOpen={Boolean(reviewModal.mode)}
                isLoading={state.processing}
                onClose={actions.closeReviewModal}
                title={
                    reviewModal.mode === "approve"
                        ? "Approve time entries"
                        : "Reject time entries"
                }
                description={`${reviewModal.entryIds.length} entry(s) selected for ${reviewModal.mode ?? "review"}.`}
            >
                <form
                    onSubmit={actions.handleConfirmReview}
                    className="space-y-4"
                >
                    <Alert message={reviewModal.error} />

                    <Textarea
                        id="reviewNote"
                        label={
                            reviewModal.mode === "approve"
                                ? "Comment (optional)"
                                : "Rejection reason"
                        }
                        required={reviewModal.mode === "reject"}
                        minLength={reviewModal.mode === "reject" ? 3 : undefined}
                        maxLength={reviewModal.mode === "reject" ? 1000 : 500}
                        rows={3}
                        value={reviewModal.note}
                        onChange={(e) => actions.setReviewNote(e.target.value)}
                        placeholder={
                            reviewModal.mode === "approve"
                                ? "Optional approval note..."
                                : "Explain why these entries are rejected..."
                        }
                        disabled={state.processing}
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeReviewModal}
                            disabled={state.processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant={
                                reviewModal.mode === "reject"
                                    ? "danger"
                                    : "primary"
                            }
                            loading={state.processing}
                        >
                            {reviewModal.mode === "approve"
                                ? "Approve"
                                : "Reject"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
