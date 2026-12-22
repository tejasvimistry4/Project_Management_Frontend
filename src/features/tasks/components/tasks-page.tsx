"use client";

import Link from "next/link";
import {
    CalendarDays,
    ClipboardList,
    Plus,
    UserRound,
} from "lucide-react";

import Input from "@/components/forms/input";
import SearchInput from "@/components/forms/search-input";
import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import RowActions, {
    buildCrudActionItems,
} from "@/components/tables/rowActions";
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
import Table, { TableTitleCell } from "@/components/tables/table";
import {
    TASK_PRIORITY_OPTIONS,
    TASK_STATUS_OPTIONS,
    formatTaskLabel,
    getTaskPriorityStyle,
    getTaskStatusStyle,
} from "@/constants/task";
import { useTasks } from "@/features/tasks/hooks/use-tasks";
import type { TaskPriority, TaskStatus } from "@/types/task";
import { formatDate } from "@/utils/date";

export default function TasksPage() {
    const {
        tasks,
        meta,
        summaryText,
        dataState,
        queryState,
        actionState,
        modalState,
        options,
        permissions,
        ...actions
    } = useTasks();

    const isDeletingSelected = Boolean(
        actionState.confirmDeleteTask &&
            actionState.busyTaskIds[actionState.confirmDeleteTask.id],
    );

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Tasks"
                description="View and track tasks across your projects."
                actions={
                    permissions.canCreateAnyTask ? (
                        <Button
                            onClick={actions.openCreateModal}
                            leftIcon={<Plus size={18} />}
                        >
                            New task
                        </Button>
                    ) : undefined
                }
            />

            <Alert message={dataState.error} />

            <Modal
                isOpen={modalState.isOpen}
                isLoading={modalState.saving}
                onClose={actions.closeTaskModal}
                title={modalState.editingTask ? "Update task" : "Create task"}
                description={
                    modalState.editingTask
                        ? "Update the task details below."
                        : "Choose a project and enter the task details."
                }
            >
                <form onSubmit={actions.handleSubmitTask} className="space-y-4">
                    <Alert message={modalState.error} />

                    <div className="grid gap-4 md:grid-cols-2">
                        <Select
                            id="taskProjectId"
                            label="Project"
                            value={modalState.form.projectId}
                            onChange={(event) =>
                                actions.updateForm(
                                    "projectId",
                                    event.target.value,
                                )
                            }
                            required={!modalState.editingTask}
                            disabled={
                                modalState.saving ||
                                dataState.projectsLoading ||
                                Boolean(modalState.editingTask)
                            }
                            options={[
                                { value: "", label: "Select project" },
                                ...options.projects,
                            ]}
                        />

                        <Input
                            id="taskTitle"
                            label="Title"
                            value={modalState.form.title}
                            onChange={(event) =>
                                actions.updateForm("title", event.target.value)
                            }
                            placeholder="Implement JWT refresh flow"
                            required
                            minLength={2}
                            maxLength={200}
                            disabled={modalState.saving}
                        />
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        <Select
                            id="taskStatus"
                            label="Status"
                            value={modalState.form.status}
                            onChange={(event) =>
                                actions.updateForm(
                                    "status",
                                    event.target.value as TaskStatus,
                                )
                            }
                            options={TASK_STATUS_OPTIONS}
                            disabled={modalState.saving}
                        />

                        <Select
                            id="taskPriority"
                            label="Priority"
                            value={modalState.form.priority}
                            onChange={(event) =>
                                actions.updateForm(
                                    "priority",
                                    event.target.value as TaskPriority,
                                )
                            }
                            options={TASK_PRIORITY_OPTIONS}
                            disabled={modalState.saving}
                        />

                        <Input
                            id="taskDueDate"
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

                    <Select
                        id="taskAssigneeId"
                        label="Assignee"
                        value={modalState.form.assigneeId}
                        onChange={(event) =>
                            actions.updateForm(
                                "assigneeId",
                                event.target.value,
                            )
                        }
                        disabled={
                            modalState.saving ||
                            dataState.membersLoading ||
                            !modalState.form.projectId
                        }
                        options={options.assignees}
                    />

                    <Textarea
                        id="taskDescription"
                        label="Description"
                        rows={3}
                        maxLength={5000}
                        value={modalState.form.description}
                        onChange={(event) =>
                            actions.updateForm(
                                "description",
                                event.target.value,
                            )
                        }
                        placeholder="Add details or acceptance criteria..."
                        disabled={modalState.saving}
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeTaskModal}
                            disabled={modalState.saving}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={modalState.saving}>
                            {modalState.editingTask
                                ? "Save changes"
                                : "Create task"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <FilterBar>
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <SearchInput
                        value={queryState.search}
                        onChange={(value) => actions.setFilter("search", value)}
                        placeholder="Search tasks, projects, or assignees..."
                    />
                    <Select
                        size="sm"
                        aria-label="Filter tasks by status"
                        value={queryState.statusFilter}
                        onChange={(event) =>
                            actions.setFilter(
                                "statusFilter",
                                event.target.value,
                            )
                        }
                        options={options.statuses}
                        containerClassName="sm:w-48"
                    />
                </div>
            </FilterBar>

            <ListToolbar
                summary={summaryText}
                onRefresh={actions.refreshTasks}
                loading={dataState.loading}
            />

            <Table
                data={tasks}
                getRowKey={(task) => task.id}
                loading={dataState.loading}
                columns={[
                    {
                        key: "task",
                        header: "Task",
                        render: (task) => (
                            <TableTitleCell
                                title={task.title}
                                description={task.description}
                                href={`/tasks/${task.id}`}
                            />
                        ),
                    },
                    {
                        key: "project",
                        header: "Project",
                        nowrap: true,
                        render: (task) => (
                            <Link
                                href={`/projects/${task.project.id}`}
                                className="transition hover:text-indigo-600"
                            >
                                {task.project.name}
                            </Link>
                        ),
                    },
                    {
                        key: "assignee",
                        header: "Assignee",
                        nowrap: true,
                        render: (task) => (
                            <div className="flex items-center gap-2">
                                <UserRound
                                    size={15}
                                    className="shrink-0 text-slate-400"
                                />
                                <span>
                                    {task.assignee?.name ?? "Unassigned"}
                                </span>
                            </div>
                        ),
                    },
                    {
                        key: "status",
                        header: "Status",
                        render: (task) => {
                            const rowBusy = Boolean(
                                actionState.busyTaskIds[task.id],
                            );
                            const perms = permissions.getTaskPermissions(task);
                            return perms.canUpdateStatus ? (
                                <Select
                                    size="sm"
                                    aria-label={`Status for ${task.title}`}
                                    value={task.status}
                                    disabled={rowBusy}
                                    onChange={(event) =>
                                        void actions.handleStatusChange(
                                            task,
                                            event.target.value as TaskStatus,
                                        )
                                    }
                                    options={TASK_STATUS_OPTIONS}
                                    containerClassName="w-36"
                                />
                            ) : (
                                <StatusBadge
                                    label={formatTaskLabel(task.status)}
                                    styleClass={getTaskStatusStyle(task.status)}
                                    size="sm"
                                />
                            );
                        },
                    },
                    {
                        key: "priority",
                        header: "Priority",
                        render: (task) => (
                            <StatusBadge
                                label={formatTaskLabel(task.priority)}
                                styleClass={getTaskPriorityStyle(task.priority)}
                                size="sm"
                            />
                        ),
                    },
                    {
                        key: "dueDate",
                        header: "Due date",
                        nowrap: true,
                        cellClassName: "text-slate-600",
                        render: (task) => (
                            <div className="flex items-center gap-1.5">
                                <CalendarDays
                                    size={15}
                                    className="shrink-0 text-slate-400"
                                />
                                <span>{formatDate(task.dueDate)}</span>
                            </div>
                        ),
                    },
                    {
                        key: "actions",
                        header: "Actions",
                        align: "right",
                        render: (task) => {
                            const rowBusy = Boolean(
                                actionState.busyTaskIds[task.id],
                            );
                            const perms = permissions.getTaskPermissions(task);
                            const actionItems = buildCrudActionItems({
                                canEdit: perms.canEdit,
                                canDelete: perms.canDelete,
                                editLabel: "Update",
                                onEdit: () => actions.openEditModal(task),
                                onDelete: () =>
                                    actions.setConfirmDeleteTask(task),
                            });
                            return (
                                <RowActions
                                    viewHref={`/tasks/${task.id}`}
                                    itemName={task.title}
                                    items={actionItems}
                                    disabled={rowBusy}
                                />
                            );
                        },
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={
                            <ClipboardList className="h-9 w-9 text-slate-300" />
                        }
                        title="No tasks found"
                        description={
                            queryState.search ||
                            queryState.statusFilter !== "ALL"
                                ? "Try changing your search or status filter."
                                : permissions.canCreateAnyTask
                                    ? "Create your first task to start tracking work."
                                    : "No tasks are available in your projects yet."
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
                open={Boolean(actionState.confirmDeleteTask)}
                onClose={() => {
                    if (!isDeletingSelected)
                        actions.setConfirmDeleteTask(null);
                }}
                onConfirm={() => void actions.handleConfirmDeleteTask()}
                loading={isDeletingSelected}
                title="Delete task"
                message={
                    actionState.confirmDeleteTask
                        ? `Are you sure you want to delete "${actionState.confirmDeleteTask.title}"? This action cannot be undone.`
                        : ""
                }
                confirmText="Delete"
                variant="danger"
            />
        </div>
    );
}
