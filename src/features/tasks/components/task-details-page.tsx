"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    History,
    MessageSquare,
    Pencil,
    Timer,
    Trash2,
    UserRound,
} from "lucide-react";

import Input from "@/components/forms/input";
import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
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
    TASK_PRIORITY_OPTIONS,
    TASK_STATUS_OPTIONS,
    formatTaskLabel,
    getTaskPriorityStyle,
    getTaskStatusStyle,
} from "@/constants/task";
import CommentsSection from "@/features/comment/components/comments-section";
import { useTaskDetails } from "@/features/tasks/hooks/use-task-details";
import type { TaskPriority, TaskStatus } from "@/types/task";
import { formatDate, formatDateTime } from "@/utils/date";
import {
    formatHistoryValues,
    isCommentHistoryEntry,
} from "@/utils/history";

const formatTaskHistoryField = (key: string, item: unknown) =>
    key === "status" || key === "priority"
        ? formatTaskLabel(String(item))
        : null;

export default function TaskDetailsPage({ taskId }: { taskId: string }) {
    const [commentCount, setCommentCount] = useState<number | null>(null);
    const {
        task,
        history,
        detailsState,
        actionState,
        editModalState,
        updating,
        options,
        permissions,
        ...actions
    } = useTaskDetails(taskId);

    if (detailsState.loading) {
        return <LoadingState label="Loading task..." />;
    }

    if (!task) {
        return (
            <NotFoundState
                message={detailsState.error || "Task could not be found."}
                backHref="/tasks"
                backLabel="Back to tasks"
            />
        );
    }

    const taskHistory = history.filter((item) => !isCommentHistoryEntry(item));

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <div>
                <Link
                    href="/tasks"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
                >
                    <ArrowLeft size={16} />
                    Back to tasks
                </Link>

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                {task.title}
                            </h1>
                            <StatusBadge
                                label={formatTaskLabel(task.status)}
                                styleClass={getTaskStatusStyle(task.status)}
                            />
                            <StatusBadge
                                label={formatTaskLabel(task.priority)}
                                styleClass={getTaskPriorityStyle(task.priority)}
                            />
                        </div>
                        <Link
                            href={`/projects/${task.project.id}`}
                            className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
                        >
                            {task.project.name}
                        </Link>
                    </div>

                    {(permissions.canEdit || permissions.canDelete) && (
                        <div className="flex flex-wrap gap-2">
                            {permissions.canEdit && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={actions.openEditModal}
                                    leftIcon={<Pencil size={15} />}
                                >
                                    Edit
                                </Button>
                            )}
                            {permissions.canDelete && (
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
                    )}
                </div>
            </div>

            <Alert message={detailsState.error} />

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={<UserRound size={19} />}
                    label="Assignee"
                    value={task.assignee?.name ?? "Unassigned"}
                />
                <StatCard
                    icon={<CalendarDays size={19} />}
                    label="Due date"
                    value={formatDate(task.dueDate)}
                />
                <StatCard
                    icon={<MessageSquare size={19} />}
                    label="Comments"
                    value={commentCount ?? task._count.comments}
                />
                <StatCard
                    icon={<Timer size={19} />}
                    label="Time entries"
                    value={task._count.timeEntries}
                />
            </section>

            <section className="grid gap-6 xl:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Task description
                    </h2>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {task.description || "No description provided."}
                    </p>

                    <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                        <InfoItem
                            label="Assignee email"
                            value={task.assignee?.email ?? "—"}
                        />
                        <InfoItem
                            label="Created"
                            value={formatDateTime(task.createdAt)}
                        />
                        <InfoItem
                            label="Last updated"
                            value={formatDateTime(task.updatedAt)}
                        />
                        <InfoItem
                            label="Completed"
                            value={formatDateTime(task.completedAt)}
                        />
                        <InfoItem
                            label="Task ID"
                            value={task.id}
                            className="sm:col-span-2"
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Task activity
                    </h2>
                    <div className="mt-5 space-y-4">
                        {permissions.canUpdateStatus ? (
                            <Select
                                size="sm"
                                label="Status"
                                value={task.status}
                                disabled={updating}
                                onChange={(event) =>
                                    void actions.handleStatusChange(
                                        event.target.value as TaskStatus,
                                    )
                                }
                                options={TASK_STATUS_OPTIONS}
                            />
                        ) : (
                            <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2">
                                <span className="text-xs font-medium text-slate-500">
                                    Status
                                </span>
                                <StatusBadge
                                    label={formatTaskLabel(task.status)}
                                    styleClass={getTaskStatusStyle(task.status)}
                                    size="sm"
                                />
                            </div>
                        )}
                        {permissions.canAssign && (
                            <Select
                                size="sm"
                                label="Assignee"
                                value={task.assigneeId ?? ""}
                                disabled={
                                    updating || detailsState.membersLoading
                                }
                                onChange={(event) =>
                                    void actions.handleAssignChange(
                                        event.target.value,
                                    )
                                }
                                options={options.assignees}
                            />
                        )}
                        <InfoItem
                            icon={<Clock3 size={17} />}
                            label="Due date"
                            value={formatDateTime(task.dueDate)}
                        />
                        <InfoItem
                            icon={<History size={17} />}
                            label="History records"
                            value={task._count.histories}
                        />
                    </div>
                </div>
            </section>

            <CommentsSection
                entityType="TASK"
                entityId={task.id}
                onCountChange={setCommentCount}
            />

            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-4">
                    <h2 className="font-semibold text-slate-900">
                        Task history
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Recorded changes and activity for this task
                    </p>
                </div>

                {detailsState.historyError ? (
                    <div className="p-5">
                        <Alert message={detailsState.historyError} />
                    </div>
                ) : taskHistory.length === 0 ? (
                    <div className="p-5">
                        <EmptyState
                            icon={
                                <History className="h-8 w-8 text-slate-300" />
                            }
                            title="No history records found"
                            description="Changes and activity on this task will appear here."
                        />
                    </div>
                ) : (
                    <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                        {taskHistory.map((item) => (
                            <div key={item.id} className="px-5 py-4">
                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                    <div>
                                        <p className="text-sm font-medium text-slate-900">
                                            {formatTaskLabel(item.action)}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-600">
                                            By {item.user.name}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            {item.user.email}
                                        </p>
                                    </div>
                                    <p className="text-xs text-slate-400">
                                        {formatDateTime(item.createdAt)}
                                    </p>
                                </div>

                                {(item.oldValue || item.newValue) && (
                                    <div className="mt-3 grid gap-3 rounded-lg bg-slate-50 p-3 text-xs sm:grid-cols-2">
                                        <div>
                                            <p className="font-semibold text-slate-500">
                                                Previous
                                            </p>
                                            <p className="mt-1 break-words text-slate-700">
                                                {formatHistoryValues(
                                                    item.oldValue,
                                                    options.memberNamesById,
                                                    formatTaskHistoryField,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-500">
                                                Updated
                                            </p>
                                            <p className="mt-1 break-words text-slate-700">
                                                {formatHistoryValues(
                                                    item.newValue,
                                                    options.memberNamesById,
                                                    formatTaskHistoryField,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <Modal
                isOpen={editModalState.isOpen}
                isLoading={updating}
                onClose={actions.closeEditModal}
                title="Update task"
                description="Update the task details below."
            >
                <form
                    onSubmit={actions.handleUpdateTask}
                    className="space-y-4"
                >
                    <Alert message={editModalState.error} />

                    <Input
                        id="taskTitle"
                        label="Title"
                        value={editModalState.form.title}
                        onChange={(event) =>
                            actions.updateForm("title", event.target.value)
                        }
                        placeholder="Implement JWT refresh flow"
                        required
                        minLength={2}
                        maxLength={200}
                        disabled={updating}
                    />

                    <div className="grid gap-4 md:grid-cols-3">
                        <Select
                            id="taskStatus"
                            label="Status"
                            value={editModalState.form.status}
                            onChange={(event) =>
                                actions.updateForm(
                                    "status",
                                    event.target.value as TaskStatus,
                                )
                            }
                            options={TASK_STATUS_OPTIONS}
                            disabled={updating}
                        />

                        <Select
                            id="taskPriority"
                            label="Priority"
                            value={editModalState.form.priority}
                            onChange={(event) =>
                                actions.updateForm(
                                    "priority",
                                    event.target.value as TaskPriority,
                                )
                            }
                            options={TASK_PRIORITY_OPTIONS}
                            disabled={updating}
                        />

                        <Input
                            id="taskDueDate"
                            label="Due date"
                            type="date"
                            value={editModalState.form.dueDate}
                            onChange={(event) =>
                                actions.updateForm(
                                    "dueDate",
                                    event.target.value,
                                )
                            }
                            disabled={updating}
                        />
                    </div>

                    <Select
                        id="taskAssigneeId"
                        label="Assignee"
                        value={editModalState.form.assigneeId}
                        onChange={(event) =>
                            actions.updateForm(
                                "assigneeId",
                                event.target.value,
                            )
                        }
                        options={options.modalAssignees}
                        disabled={updating || detailsState.membersLoading}
                    />

                    <Textarea
                        id="taskDescription"
                        label="Description"
                        rows={3}
                        maxLength={5000}
                        value={editModalState.form.description}
                        onChange={(event) =>
                            actions.updateForm(
                                "description",
                                event.target.value,
                            )
                        }
                        placeholder="Add details or acceptance criteria..."
                        disabled={updating}
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeEditModal}
                            disabled={updating}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={updating}>
                            Save changes
                        </Button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                open={actionState.isDeleteConfirmOpen}
                onClose={() => {
                    if (!actionState.deleting)
                        actions.setIsDeleteConfirmOpen(false);
                }}
                onConfirm={() => void actions.handleDeleteTask()}
                loading={actionState.deleting}
                title="Delete task"
                message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
                confirmText="Delete"
                variant="danger"
            />
        </div>
    );
}
