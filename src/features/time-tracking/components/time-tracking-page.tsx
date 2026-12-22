"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart3,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Plus,
    RotateCcw,
    Send,
    X,
} from "lucide-react";

import Input from "@/components/forms/input";
import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import RowActions, {
    buildCrudActionItems,
} from "@/components/tables/rowActions";
import Table, { TableTitleCell } from "@/components/tables/table";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import ListToolbar from "@/components/ui/list-toolbar";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatTimesheetLabel,
    getTimesheetStatusStyle,
} from "@/constants/time-tracking";
import { useTimeTracking } from "@/features/time-tracking/hooks/use-timetracking";
import { formatDate } from "@/utils/date";
import type { TimesheetStatus } from "@/types/time-entry";

const TIME_TRACKING_TABS = [
    { href: "/time-tracking", label: "Time Entries", icon: Clock3 },
    {
        href: "/time-tracking/timesheets",
        label: "Timesheets",
        icon: CalendarDays,
    },
    {
        href: "/time-tracking/approvals",
        label: "Approvals",
        icon: CheckCircle2,
    },
    { href: "/time-tracking/summary", label: "Summary", icon: BarChart3 },
];

export function TimeTrackingNav() {
    const pathname = usePathname();

    return (
        <nav className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
            {TIME_TRACKING_TABS.map((tab) => {
                const Icon = tab.icon;
                const active =
                    tab.href === "/time-tracking"
                        ? pathname === "/time-tracking"
                        : pathname.startsWith(tab.href);
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                            active
                                ? "bg-indigo-600 text-white shadow-xs"
                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                    >
                        <Icon size={16} />
                        {tab.label}
                    </Link>
                );
            })}
        </nav>
    );
}

export default function TimeTrackingPage() {
    const {
        currentUser,
        entries,
        meta,
        summaryText,
        draftEntryIds,
        dataState,
        queryState,
        actionState,
        modalState,
        options,
        ...actions
    } = useTimeTracking();

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Time Tracking"
                description="Log manual time entries, submit timesheets, and track hours across projects."
                actions={
                    <div className="flex flex-wrap gap-2">
                        {draftEntryIds.length > 0 && (
                            <Button
                                variant="outline"
                                loading={actionState.submittingBulk}
                                onClick={() =>
                                    void actions.handleSubmitEntryIds(
                                        draftEntryIds,
                                    )
                                }
                                leftIcon={<Send size={16} />}
                            >
                                Submit drafts ({draftEntryIds.length})
                            </Button>
                        )}
                        <Button
                            onClick={actions.openCreateModal}
                            leftIcon={<Plus size={18} />}
                        >
                            Log time
                        </Button>
                    </div>
                }
            />

            <TimeTrackingNav />

            <Alert message={dataState.error} />

            <FilterBar>
                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
                        <Select
                            size="sm"
                            aria-label="Filter by project"
                            value={queryState.projectFilter}
                            onChange={(e) =>
                                actions.setFilter(
                                    "projectFilter",
                                    e.target.value,
                                )
                            }
                            options={options.projectFilters}
                            containerClassName="lg:w-48"
                        />
                        <Select
                            size="sm"
                            aria-label="Filter by status"
                            value={queryState.statusFilter}
                            onChange={(e) =>
                                actions.setFilter(
                                    "statusFilter",
                                    e.target.value,
                                )
                            }
                            options={options.statuses}
                            containerClassName="lg:w-40"
                        />
                        <Input
                            type="date"
                            aria-label="Start date"
                            title="From date"
                            value={queryState.startDate}
                            onChange={(e) =>
                                actions.setFilter("startDate", e.target.value)
                            }
                            className="h-9 py-1.5 text-xs"
                            containerClassName="lg:w-40"
                        />
                        <Input
                            type="date"
                            aria-label="End date"
                            title="To date"
                            value={queryState.endDate}
                            onChange={(e) =>
                                actions.setFilter("endDate", e.target.value)
                            }
                            className="h-9 py-1.5 text-xs"
                            containerClassName="lg:w-40"
                        />
                    </div>

                    {(queryState.projectFilter !== "ALL" ||
                        queryState.statusFilter !== "ALL" ||
                        queryState.startDate ||
                        queryState.endDate) && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                actions.setFilter("projectFilter", "ALL");
                                actions.setFilter("statusFilter", "ALL");
                                actions.setFilter("startDate", "");
                                actions.setFilter("endDate", "");
                            }}
                            leftIcon={<X size={14} />}
                        >
                            Clear filters
                        </Button>
                    )}
                </div>
            </FilterBar>

            <ListToolbar
                summary={summaryText}
                onRefresh={actions.refresh}
                loading={dataState.loading}
            />

            <Table
                data={entries}
                getRowKey={(entry) => entry.id}
                loading={dataState.loading}
                columns={[
                    {
                        key: "task",
                        header: "Task / Project",
                        render: (entry) => (
                            <TableTitleCell
                                title={entry.task.title}
                                description={`${entry.task.project.name} · ${entry.user.name}`}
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
                        key: "notes",
                        header: "Notes",
                        render: (entry) => (
                            <div className="max-w-xs space-y-0.5">
                                <span className="line-clamp-1 text-sm text-slate-600">
                                    {entry.notes || "—"}
                                </span>
                                {entry.status === "REJECTED" &&
                                    entry.rejectionReason && (
                                        <p className="line-clamp-1 text-xs text-rose-600">
                                            Reason: {entry.rejectionReason}
                                        </p>
                                    )}
                            </div>
                        ),
                    },
                    {
                        key: "actions",
                        header: "Actions",
                        align: "right",
                        render: (entry) => {
                            const isOwner = currentUser?.id === entry.userId;
                            const canModify =
                                isOwner &&
                                (entry.status === "DRAFT" ||
                                    entry.status === "REJECTED");
                            const canRecall =
                                isOwner && entry.status === "SUBMITTED";
                            const busy = actionState.busyId === entry.id;

                            const items = [
                                ...buildCrudActionItems({
                                    canEdit: canModify,
                                    canDelete: canModify,
                                    onEdit: () => actions.openEditModal(entry),
                                    onDelete: () =>
                                        actions.setConfirmDelete(entry),
                                    disabled: busy,
                                }),
                                ...(canModify
                                    ? [
                                          {
                                              key: "submit",
                                              label: "Submit",
                                              icon: <Send size={14} />,
                                              onClick: () =>
                                                  void actions.handleSubmitEntryIds(
                                                      [entry.id],
                                                  ),
                                              disabled:
                                                  actionState.submittingBulk,
                                          },
                                      ]
                                    : []),
                                ...(canRecall
                                    ? [
                                          {
                                              key: "recall",
                                              label: "Recall",
                                              icon: <RotateCcw size={14} />,
                                              onClick: () =>
                                                  void actions.handleRecallEntryIds(
                                                      [entry.id],
                                                  ),
                                              disabled:
                                                  actionState.submittingBulk,
                                          },
                                      ]
                                    : []),
                            ];

                            return (
                                <RowActions
                                    viewHref={`/time-tracking/${entry.id}`}
                                    itemName={entry.task.title}
                                    items={items}
                                    disabled={busy}
                                />
                            );
                        },
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={<Clock3 className="h-9 w-9 text-slate-300" />}
                        title="No time entries found"
                        description="Log your first time entry or adjust your filters."
                        action={
                            <Button
                                size="sm"
                                onClick={actions.openCreateModal}
                                leftIcon={<Plus size={16} />}
                            >
                                Log time
                            </Button>
                        }
                    />
                }
            />

            <Pagination
                meta={meta}
                page={queryState.page}
                loading={dataState.loading}
                onPageChange={actions.setPage}
            />

            <Modal
                isOpen={modalState.isOpen}
                isLoading={modalState.saving}
                onClose={actions.closeModal}
                title={
                    modalState.editingEntry
                        ? "Update time entry"
                        : "Log time entry"
                }
                description="Select a project and task, then enter hours worked."
            >
                <form
                    onSubmit={actions.handleSubmitEntry}
                    className="space-y-4"
                >
                    <Alert message={modalState.error} />

                    <div className="grid gap-4 md:grid-cols-2">
                        <Select
                            id="entryProjectId"
                            label="Project"
                            value={modalState.form.projectId}
                            onChange={(e) =>
                                actions.updateForm("projectId", e.target.value)
                            }
                            disabled={
                                modalState.saving || dataState.projectsLoading
                            }
                            options={[
                                { value: "", label: "Select project" },
                                ...options.projects,
                            ]}
                        />
                        <Select
                            id="entryTaskId"
                            label="Task"
                            value={modalState.form.taskId}
                            onChange={(e) =>
                                actions.updateForm("taskId", e.target.value)
                            }
                            required
                            disabled={
                                modalState.saving ||
                                dataState.tasksLoading ||
                                !modalState.form.projectId
                            }
                            options={[
                                { value: "", label: "Select task" },
                                ...options.tasks,
                            ]}
                        />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <Input
                            id="entryHours"
                            label="Hours"
                            type="number"
                            step="0.1"
                            min="0.1"
                            max="24"
                            required
                            value={modalState.form.hours}
                            onChange={(e) =>
                                actions.updateForm("hours", e.target.value)
                            }
                            disabled={modalState.saving}
                        />
                        <Input
                            id="entryWorkDate"
                            label="Work date"
                            type="date"
                            required
                            value={modalState.form.workDate}
                            onChange={(e) =>
                                actions.updateForm("workDate", e.target.value)
                            }
                            disabled={modalState.saving}
                        />
                    </div>

                    <Textarea
                        id="entryNotes"
                        label="Notes"
                        rows={3}
                        maxLength={1000}
                        value={modalState.form.notes}
                        onChange={(e) =>
                            actions.updateForm("notes", e.target.value)
                        }
                        placeholder="What did you work on?"
                        disabled={modalState.saving}
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeModal}
                            disabled={modalState.saving}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={modalState.saving}>
                            {modalState.editingEntry
                                ? "Save changes"
                                : "Log time"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                open={Boolean(actionState.confirmDelete)}
                onClose={() => actions.setConfirmDelete(null)}
                onConfirm={actions.handleConfirmDelete}
                title="Delete time entry"
                message="Are you sure you want to delete this time entry? This action cannot be undone."
                confirmText="Delete"
                loading={Boolean(actionState.busyId)}
            />
        </div>
    );
}

export type { TimesheetStatus };
