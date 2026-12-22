"use client";

import Link from "next/link";
import {
    AlertTriangle,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Flag,
    Plus,
} from "lucide-react";

import Input from "@/components/forms/input";
import SearchInput from "@/components/forms/search-input";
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
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    MILESTONE_STATUS_OPTIONS,
    formatMilestoneLabel,
    getMilestoneStatusStyle,
} from "@/constants/milestone";
import { useMilestones } from "@/features/milestones/hooks/use-milestones";
import { formatDate, formatDateRange } from "@/utils/date";
import type { MilestoneStatus } from "@/types/milestone";

export default function MilestonesPage() {
    const {
        milestones,
        meta,
        summaryText,
        dataState,
        queryState,
        actionState,
        modalState,
        options,
        permissions,
        ...actions
    } = useMilestones();

    const isDeletingSelected = Boolean(
        actionState.confirmDeleteMilestone &&
            actionState.busyMilestoneIds[actionState.confirmDeleteMilestone.id],
    );

    const hasActiveFilters = Boolean(
        queryState.search.trim() ||
        queryState.projectFilter !== "ALL" ||
        queryState.statusFilter !== "ALL" ||
        queryState.overdueFilter !== "ALL",
    );

    let completedCount = 0;
    let inProgressCount = 0;
    let overdueCount = 0;
    for (const m of milestones) {
        if (m.status === "COMPLETED") completedCount++;
        else if (m.status === "IN_PROGRESS") inProgressCount++;
        if (m.progress.isOverdue) overdueCount++;
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Milestones"
                description="Plan project milestones, link tasks, and track completion and overdue status."
                actions={
                    permissions.canCreateAnyMilestone ? (
                        <Button
                            onClick={actions.openCreateModal}
                            leftIcon={<Plus size={18} />}
                        >
                            New milestone
                        </Button>
                    ) : undefined
                }
            />

            <Alert message={dataState.error} />

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        icon: <Flag size={19} />,
                        label: "Total milestones",
                        value: meta?.total ?? milestones.length,
                    },
                    {
                        icon: <Clock3 size={19} />,
                        label: "In progress",
                        value: inProgressCount,
                    },
                    {
                        icon: <CheckCircle2 size={19} />,
                        label: "Completed",
                        value: completedCount,
                    },
                    {
                        icon: <AlertTriangle size={19} />,
                        label: "Overdue",
                        value: overdueCount,
                    },
                ].map((stat) => (
                    <StatCard key={stat.label} {...stat} />
                ))}
            </section>

            <Modal
                isOpen={modalState.isOpen}
                isLoading={modalState.saving}
                onClose={actions.closeMilestoneModal}
                title={
                    modalState.editingMilestone
                        ? "Update milestone"
                        : "Create milestone"
                }
                description={
                    modalState.editingMilestone
                        ? "Update the milestone details below."
                        : "Choose a project and enter the milestone details."
                }
            >
                <form
                    onSubmit={actions.handleSubmitMilestone}
                    className="space-y-4"
                >
                    <Alert message={modalState.error} />

                    <div className="grid gap-4 md:grid-cols-2">
                        <Select
                            id="milestoneProjectId"
                            label="Project"
                            value={modalState.form.projectId}
                            onChange={(event) =>
                                actions.updateForm(
                                    "projectId",
                                    event.target.value,
                                )
                            }
                            required={!modalState.editingMilestone}
                            disabled={
                                modalState.saving ||
                                dataState.projectsLoading ||
                                Boolean(modalState.editingMilestone)
                            }
                            options={[
                                { value: "", label: "Select project" },
                                ...options.projects,
                            ]}
                        />

                        <Input
                            id="milestoneName"
                            label="Name"
                            value={modalState.form.name}
                            onChange={(event) =>
                                actions.updateForm("name", event.target.value)
                            }
                            placeholder="v1.0 Release"
                            required
                            minLength={2}
                            maxLength={200}
                            disabled={modalState.saving}
                        />
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        <Select
                            id="milestoneStatus"
                            label="Status"
                            value={modalState.form.status}
                            onChange={(event) =>
                                actions.updateForm(
                                    "status",
                                    event.target.value as MilestoneStatus,
                                )
                            }
                            options={MILESTONE_STATUS_OPTIONS}
                            disabled={modalState.saving}
                        />

                        <Input
                            id="milestoneStartDate"
                            label="Start date"
                            type="date"
                            value={modalState.form.startDate}
                            onChange={(event) =>
                                actions.updateForm(
                                    "startDate",
                                    event.target.value,
                                )
                            }
                            disabled={modalState.saving}
                        />

                        <Input
                            id="milestoneDueDate"
                            label="Due date"
                            type="date"
                            value={modalState.form.dueDate}
                            onChange={(event) =>
                                actions.updateForm(
                                    "dueDate",
                                    event.target.value,
                                )
                            }
                            disabled={modalState.saving}
                        />
                    </div>

                    <Textarea
                        id="milestoneDescription"
                        label="Description"
                        value={modalState.form.description}
                        onChange={(event) =>
                            actions.updateForm(
                                "description",
                                event.target.value,
                            )
                        }
                        placeholder="Describe the milestone goals and deliverables..."
                        rows={3}
                        maxLength={5000}
                        disabled={modalState.saving}
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeMilestoneModal}
                            disabled={modalState.saving}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={modalState.saving}>
                            {modalState.editingMilestone
                                ? "Save changes"
                                : "Create milestone"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <FilterBar>
                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
                    <SearchInput
                        value={queryState.search}
                        onChange={(value) => actions.setFilter("search", value)}
                        placeholder="Search milestones..."
                    />
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
                        {[
                            {
                                key: "projectFilter" as const,
                                value: queryState.projectFilter,
                                options: options.projectFilters,
                                label: "Filter by project",
                                width: "lg:w-44",
                            },
                            {
                                key: "statusFilter" as const,
                                value: queryState.statusFilter,
                                options: options.statuses,
                                label: "Filter by status",
                                width: "lg:w-40",
                            },
                            {
                                key: "overdueFilter" as const,
                                value: queryState.overdueFilter,
                                options: options.overdue,
                                label: "Filter by timeline",
                                width: "lg:w-40",
                            },
                        ].map((item) => (
                            <Select
                                key={item.key}
                                size="sm"
                                value={item.value}
                                onChange={(event) =>
                                    actions.setFilter(
                                        item.key,
                                        event.target.value,
                                    )
                                }
                                options={item.options}
                                aria-label={item.label}
                                containerClassName={item.width}
                            />
                        ))}
                    </div>
                </div>
            </FilterBar>

            <ListToolbar
                summary={summaryText}
                onRefresh={actions.refreshMilestones}
                loading={dataState.loading}
            />

            <Table
                data={milestones}
                getRowKey={(milestone) => milestone.id}
                loading={dataState.loading}
                columns={[
                    {
                        key: "milestone",
                        header: "Milestone",
                        render: (milestone) => (
                            <TableTitleCell
                                title={milestone.name}
                                description={milestone.description}
                                href={`/milestones/${milestone.id}`}
                            />
                        ),
                    },
                    {
                        key: "project",
                        header: "Project",
                        nowrap: true,
                        render: (milestone) => (
                            <Link
                                href={`/projects/${milestone.project.id}`}
                                className="transition hover:text-indigo-600"
                            >
                                {milestone.project.name}
                            </Link>
                        ),
                    },
                    {
                        key: "status",
                        header: "Status",
                        render: (milestone) => (
                            <div className="flex flex-wrap items-center gap-1.5">
                                <StatusBadge
                                    label={formatMilestoneLabel(
                                        milestone.status,
                                    )}
                                    styleClass={getMilestoneStatusStyle(
                                        milestone.status,
                                    )}
                                    size="sm"
                                />
                                {milestone.progress.isOverdue && (
                                    <StatusBadge
                                        label={`${milestone.progress.daysOverdue}d overdue`}
                                        styleClass="bg-red-100 text-red-700"
                                        size="sm"
                                    />
                                )}
                            </div>
                        ),
                    },
                    {
                        key: "progress",
                        header: "Progress",
                        render: (milestone) => (
                            <div className="w-40 space-y-1.5">
                                <div className="flex items-center justify-between text-xs text-slate-600">
                                    <span className="font-semibold text-slate-900">
                                        {
                                            milestone.progress
                                                .completionPercentage
                                        }
                                        %
                                    </span>
                                    <span>
                                        {milestone.progress.completedTasks}/
                                        {milestone.progress.totalTasks} tasks
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={`h-full rounded-full transition-all ${milestone.progress.isOverdue
                                                ? "bg-red-500"
                                                : milestone.progress
                                                    .completionPercentage ===
                                                    100
                                                    ? "bg-emerald-500"
                                                    : "bg-indigo-600"
                                            }`}
                                        style={{
                                            width: `${milestone.progress.completionPercentage}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ),
                    },
                    {
                        key: "timeline",
                        header: "Timeline",
                        nowrap: true,
                        render: (milestone) => (
                            <div className="space-y-0.5 text-xs text-slate-600">
                                <div className="flex items-center gap-1.5">
                                    <CalendarDays
                                        size={13}
                                        className="text-slate-400"
                                    />
                                    <span>
                                        {milestone.startDate ||
                                            milestone.dueDate
                                            ? formatDateRange(
                                                milestone.startDate,
                                                milestone.dueDate,
                                            )
                                            : "No dates set"}
                                    </span>
                                </div>
                                {milestone.progress.isOverdue &&
                                    milestone.dueDate && (
                                        <div className="flex items-center gap-1 text-red-600">
                                            <AlertTriangle size={12} />
                                            <span>
                                                Due{" "}
                                                {formatDate(milestone.dueDate)}
                                            </span>
                                        </div>
                                    )}
                            </div>
                        ),
                    },
                    {
                        key: "actions",
                        header: "Actions",
                        align: "right",
                        render: (milestone) => {
                            const busy = Boolean(
                                actionState.busyMilestoneIds[milestone.id],
                            );
                            const canManage =
                                permissions.canManageMilestone(milestone);

                            return (
                                <RowActions
                                    viewHref={`/milestones/${milestone.id}`}
                                    itemName={milestone.name}
                                    disabled={busy}
                                    items={buildCrudActionItems({
                                        canEdit: canManage,
                                        canDelete: canManage,
                                        disabled: busy,
                                        onEdit: () =>
                                            actions.openEditModal(milestone),
                                        onDelete: () =>
                                            actions.setConfirmDeleteMilestone(
                                                milestone,
                                            ),
                                    })}
                                />
                            );
                        },
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={<Flag className="h-9 w-9 text-slate-300" />}
                        title="No milestones found"
                        description={
                            hasActiveFilters
                                ? "Try changing your search or filters."
                                : permissions.canCreateAnyMilestone
                                    ? "Create your first milestone to track project delivery."
                                    : "No milestones are available in your projects yet."
                        }
                        action={
                            !hasActiveFilters &&
                            permissions.canCreateAnyMilestone ? (
                                <Button
                                    size="sm"
                                    onClick={actions.openCreateModal}
                                    leftIcon={<Plus size={16} />}
                                >
                                    New milestone
                                </Button>
                            ) : undefined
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

            <ConfirmModal
                open={Boolean(actionState.confirmDeleteMilestone)}
                title="Delete milestone"
                message={
                    actionState.confirmDeleteMilestone
                        ? `Are you sure you want to delete "${actionState.confirmDeleteMilestone.name}"? Linked tasks will be unlinked from this milestone.`
                        : ""
                }
                confirmText="Delete milestone"
                loading={isDeletingSelected}
                onClose={() => actions.setConfirmDeleteMilestone(null)}
                onConfirm={actions.handleConfirmDeleteMilestone}
            />
        </div>
    );
}
