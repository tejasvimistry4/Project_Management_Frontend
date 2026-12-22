"use client";

import Link from "next/link";
import {
    AlertTriangle,
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Link2,
    ListTodo,
    Pencil,
    Trash2,
    Unlink,
} from "lucide-react";

import Input from "@/components/forms/input";
import SearchInput from "@/components/forms/search-input";
import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import Table, { TableTitleCell } from "@/components/tables/table";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState, {
    LoadingState,
    NotFoundState,
} from "@/components/ui/empty-state";
import InfoItem from "@/components/ui/info-item";
import Modal from "@/components/ui/modal";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    MILESTONE_STATUS_OPTIONS,
    formatMilestoneLabel,
    getMilestoneStatusStyle,
} from "@/constants/milestone";
import {
    formatTaskLabel,
    getTaskPriorityStyle,
    getTaskStatusStyle,
} from "@/constants/task";
import { useMilestoneDetails } from "@/features/milestones/hooks/use-milestone-details";
import { formatDate, formatDateRange, formatDateTime } from "@/utils/date";
import type { MilestoneStatus } from "@/types/milestone";
import { pluralize } from "@/utils/string";

export default function MilestoneDetailsPage({
    milestoneId,
}: {
    milestoneId: string;
}) {
    const {
        milestone,
        canManage,
        detailsState,
        actionState,
        editModalState,
        linkModalState,
        availableTasks,
        ...actions
    } = useMilestoneDetails(milestoneId);

    if (detailsState.loading) {
        return <LoadingState label="Loading milestone..." />;
    }

    if (!milestone) {
        return (
            <NotFoundState
                message={detailsState.error || "Milestone could not be found."}
                backHref="/milestones"
                backLabel="Back to milestones"
            />
        );
    }

    const { progress } = milestone;

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <div>
                <Link
                    href="/milestones"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
                >
                    <ArrowLeft size={16} />
                    Back to milestones
                </Link>

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                {milestone.name}
                            </h1>
                            <StatusBadge
                                label={formatMilestoneLabel(milestone.status)}
                                styleClass={getMilestoneStatusStyle(
                                    milestone.status,
                                )}
                            />
                            {progress.isOverdue && (
                                <StatusBadge
                                    label={`${progress.daysOverdue} ${pluralize(progress.daysOverdue, "day")} overdue`}
                                    styleClass="bg-red-100 text-red-700"
                                />
                            )}
                        </div>
                        <Link
                            href={`/projects/${milestone.project.id}`}
                            className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
                        >
                            {milestone.project.name}
                        </Link>
                    </div>

                    {canManage && (
                        <div className="flex flex-wrap gap-2">
                            <Button
                                size="sm"
                                onClick={actions.openLinkModal}
                                leftIcon={<Link2 size={15} />}
                            >
                                Link tasks
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={actions.openEditModal}
                                leftIcon={<Pencil size={15} />}
                            >
                                Edit
                            </Button>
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
                        </div>
                    )}
                </div>
            </div>

            {progress.isOverdue && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <AlertTriangle
                        size={18}
                        className="mt-0.5 shrink-0 text-red-600"
                    />
                    <div>
                        <p className="font-semibold">Milestone is overdue</p>
                        <p className="mt-0.5 text-red-700">
                            Due date was {formatDate(milestone.dueDate)} (
                            {progress.daysOverdue}{" "}
                            {pluralize(progress.daysOverdue, "day")} past due,{" "}
                            {progress.pendingTasks} pending{" "}
                            {pluralize(progress.pendingTasks, "task")}).
                        </p>
                    </div>
                </div>
            )}

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        icon: <CheckCircle2 size={19} />,
                        label: "Completion",
                        value: `${progress.completionPercentage}%`,
                    },
                    {
                        icon: <ListTodo size={19} />,
                        label: "Linked tasks",
                        value: `${progress.completedTasks} / ${progress.totalTasks}`,
                    },
                    {
                        icon: <Clock3 size={19} />,
                        label: "Pending tasks",
                        value: progress.pendingTasks,
                    },
                    {
                        icon: <CalendarDays size={19} />,
                        label: "Due date",
                        value: formatDate(milestone.dueDate),
                    },
                ].map((stat) => (
                    <StatCard key={stat.label} {...stat} />
                ))}
            </section>

            <section className="grid gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-slate-900">
                                Progress breakdown
                            </h2>
                            <span className="text-sm font-semibold text-slate-700">
                                {progress.completionPercentage}% complete
                            </span>
                        </div>

                        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className={`h-full rounded-full transition-all ${progress.isOverdue
                                    ? "bg-red-500"
                                    : progress.completionPercentage === 100
                                        ? "bg-emerald-500"
                                        : "bg-indigo-600"
                                    }`}
                                style={{
                                    width: `${progress.completionPercentage}%`,
                                }}
                            />
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {Object.entries(progress.tasksByStatus).map(
                                ([status, count]) => (
                                    <div
                                        key={status}
                                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs"
                                    >
                                        <StatusBadge
                                            label={formatTaskLabel(status)}
                                            styleClass={getTaskStatusStyle(
                                                status,
                                            )}
                                            size="sm"
                                        />
                                        <span className="font-semibold text-slate-800">
                                            {count}
                                        </span>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h2 className="text-base font-semibold text-slate-900">
                            Linked tasks ({milestone._count.tasks})
                        </h2>

                        <Table
                            data={milestone.tasks}
                            getRowKey={({ task }) => task.id}
                            columns={[
                                {
                                    key: "task",
                                    header: "Task",
                                    render: ({ task }) => (
                                        <TableTitleCell
                                            title={task.title}
                                            href={`/tasks/${task.id}`}
                                            fallbackDescription=""
                                        />
                                    ),
                                },
                                {
                                    key: "status",
                                    header: "Status",
                                    render: ({ task }) => (
                                        <StatusBadge
                                            label={formatTaskLabel(task.status)}
                                            styleClass={getTaskStatusStyle(
                                                task.status,
                                            )}
                                            size="sm"
                                        />
                                    ),
                                },
                                {
                                    key: "priority",
                                    header: "Priority",
                                    render: ({ task }) => (
                                        <StatusBadge
                                            label={formatTaskLabel(
                                                task.priority,
                                            )}
                                            styleClass={getTaskPriorityStyle(
                                                task.priority,
                                            )}
                                            size="sm"
                                        />
                                    ),
                                },
                                {
                                    key: "assignee",
                                    header: "Assignee",
                                    render: ({ task }) => (
                                        <span className="text-sm text-slate-700">
                                            {task.assignee?.name ??
                                                "Unassigned"}
                                        </span>
                                    ),
                                },
                                {
                                    key: "dueDate",
                                    header: "Due date",
                                    render: ({ task }) => (
                                        <span className="text-xs text-slate-600">
                                            {formatDate(task.dueDate)}
                                        </span>
                                    ),
                                },
                                ...(canManage
                                    ? [
                                          {
                                              key: "actions",
                                              header: "Actions",
                                              align: "right" as const,
                                              render: ({
                                                  task,
                                              }: (typeof milestone.tasks)[number]) => (
                                                  <Button
                                                      variant="ghost"
                                                      size="sm"
                                                      disabled={
                                                          actionState.unlinkingTaskId ===
                                                          task.id
                                                      }
                                                      onClick={() =>
                                                          actions.setConfirmUnlinkTaskId(
                                                              task.id,
                                                          )
                                                      }
                                                      leftIcon={
                                                          <Unlink size={14} />
                                                      }
                                                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                                  >
                                                      Unlink
                                                  </Button>
                                              ),
                                          },
                                      ]
                                    : []),
                            ]}
                            emptyState={
                                <EmptyState
                                    icon={
                                        <ListTodo
                                            size={30}
                                            className="text-slate-400"
                                        />
                                    }
                                    title="No tasks linked yet."
                                    description="Link tasks from this project to track milestone completion."
                                    action={
                                        canManage ? (
                                            <Button
                                                size="sm"
                                                onClick={actions.openLinkModal}
                                                leftIcon={<Link2 size={14} />}
                                            >
                                                Link tasks
                                            </Button>
                                        ) : undefined
                                    }
                                />
                            }
                        />
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                        <h2 className="text-base font-semibold text-slate-900">
                            Details
                        </h2>
                        {[
                            {
                                label: "Description",
                                value:
                                    milestone.description ||
                                    "No description provided.",
                            },
                            {
                                label: "Timeline",
                                value:
                                    milestone.startDate || milestone.dueDate
                                        ? formatDateRange(
                                              milestone.startDate,
                                              milestone.dueDate,
                                          )
                                        : "Not set",
                            },
                            {
                                label: "Created",
                                value: formatDateTime(milestone.createdAt),
                            },
                            {
                                label: "Last updated",
                                value: formatDateTime(milestone.updatedAt),
                            },
                        ].map((item) => (
                            <InfoItem key={item.label} {...item} />
                        ))}
                    </div>
                </div>
            </section>

            <Modal
                isOpen={editModalState.isOpen}
                isLoading={editModalState.saving}
                onClose={actions.closeEditModal}
                title="Update milestone"
                description="Update the milestone details below."
            >
                <form
                    onSubmit={actions.handleUpdateMilestone}
                    className="space-y-4"
                >
                    <Alert message={editModalState.error} />

                    <Input
                        id="editMilestoneName"
                        label="Name"
                        value={editModalState.form.name}
                        onChange={(event) =>
                            actions.updateForm("name", event.target.value)
                        }
                        required
                        minLength={2}
                        maxLength={200}
                        disabled={editModalState.saving}
                    />

                    <div className="grid gap-4 md:grid-cols-3">
                        <Select
                            id="editMilestoneStatus"
                            label="Status"
                            value={editModalState.form.status}
                            onChange={(event) =>
                                actions.updateForm(
                                    "status",
                                    event.target.value as MilestoneStatus,
                                )
                            }
                            options={MILESTONE_STATUS_OPTIONS}
                            disabled={editModalState.saving}
                        />
                        <Input
                            id="editMilestoneStartDate"
                            label="Start date"
                            type="date"
                            value={editModalState.form.startDate}
                            onChange={(event) =>
                                actions.updateForm(
                                    "startDate",
                                    event.target.value,
                                )
                            }
                            disabled={editModalState.saving}
                        />
                        <Input
                            id="editMilestoneDueDate"
                            label="Due date"
                            type="date"
                            value={editModalState.form.dueDate}
                            onChange={(event) =>
                                actions.updateForm(
                                    "dueDate",
                                    event.target.value,
                                )
                            }
                            disabled={editModalState.saving}
                        />
                    </div>

                    <Textarea
                        id="editMilestoneDescription"
                        label="Description"
                        value={editModalState.form.description}
                        onChange={(event) =>
                            actions.updateForm(
                                "description",
                                event.target.value,
                            )
                        }
                        rows={3}
                        maxLength={5000}
                        disabled={editModalState.saving}
                    />

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeEditModal}
                            disabled={editModalState.saving}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={editModalState.saving}>
                            Save changes
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={linkModalState.isOpen}
                isLoading={actionState.linking}
                onClose={actions.closeLinkModal}
                title="Link tasks to milestone"
                description={`Select tasks from ${milestone.project.name} to link to "${milestone.name}".`}
            >
                <form
                    onSubmit={actions.handleLinkTasks}
                    className="space-y-4"
                >
                    <Alert message={linkModalState.error} />

                    <SearchInput
                        value={linkModalState.search}
                        onChange={actions.setLinkSearch}
                        placeholder="Search project tasks..."
                    />

                    <div className="max-h-72 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-2">
                        {detailsState.tasksLoading ? (
                            <p className="py-6 text-center text-sm text-slate-500">
                                Loading project tasks...
                            </p>
                        ) : availableTasks.length === 0 ? (
                            <p className="py-6 text-center text-sm text-slate-500">
                                No available tasks to link.
                            </p>
                        ) : (
                            availableTasks.map((task) => {
                                const checked =
                                    linkModalState.selectedTaskIds.includes(
                                        task.id,
                                    );
                                return (
                                    <label
                                        key={task.id}
                                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-2.5 text-sm transition ${checked
                                            ? "border-indigo-300 bg-indigo-50/60"
                                            : "border-slate-200 hover:bg-slate-50"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() =>
                                                    actions.toggleTaskSelection(
                                                        task.id,
                                                    )
                                                }
                                                disabled={actionState.linking}
                                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-slate-900">
                                                    {task.title}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {task.assignee?.name ??
                                                        "Unassigned"}
                                                    {task.dueDate
                                                        ? ` • Due ${formatDate(task.dueDate)}`
                                                        : ""}
                                                </p>
                                            </div>
                                        </div>
                                        <StatusBadge
                                            label={formatTaskLabel(task.status)}
                                            styleClass={getTaskStatusStyle(
                                                task.status,
                                            )}
                                            size="sm"
                                        />
                                    </label>
                                );
                            })
                        )}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-xs text-slate-500">
                            {linkModalState.selectedTaskIds.length} selected
                        </span>
                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={actions.closeLinkModal}
                                disabled={actionState.linking}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                loading={actionState.linking}
                                disabled={
                                    linkModalState.selectedTaskIds.length === 0
                                }
                            >
                                Link selected
                            </Button>
                        </div>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                open={actionState.isDeleteConfirmOpen}
                title="Delete milestone"
                message={`Are you sure you want to delete "${milestone.name}"? Linked tasks will be unlinked from this milestone.`}
                confirmText="Delete milestone"
                loading={actionState.deleting}
                onClose={() => actions.setIsDeleteConfirmOpen(false)}
                onConfirm={actions.handleDeleteMilestone}
            />

            <ConfirmModal
                open={Boolean(actionState.confirmUnlinkTaskId)}
                title="Unlink task"
                message="Are you sure you want to unlink this task from the milestone?"
                confirmText="Unlink task"
                loading={Boolean(actionState.unlinkingTaskId)}
                onClose={() => actions.setConfirmUnlinkTaskId(null)}
                onConfirm={actions.handleConfirmUnlinkTask}
            />
        </div>
    );
}
