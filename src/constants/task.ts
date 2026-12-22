import {
    TASK_PRIORITIES,
    TASK_STATUSES,
    type Task,
    type TaskFormState,
    type TaskPriority,
    type TaskStatus,
    type UpdateTaskRequest,
} from "@/types/task";
import { getStyleFromMap, toSelectOptions } from "@/constants/issue";
import { toDateInputValue, toIsoDate } from "@/utils/date";
import { validateLength, validateRequired } from "@/utils/validation";

export const INITIAL_TASK_FORM: TaskFormState = {
    projectId: "",
    title: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    dueDate: "",
    assigneeId: "",
};

export function taskToFormState(task: Task): TaskFormState {
    return {
        projectId: task.projectId,
        title: task.title,
        description: task.description ?? "",
        status: task.status,
        priority: task.priority,
        dueDate: toDateInputValue(task.dueDate),
        assigneeId: task.assigneeId ?? "",
    };
}

export function buildUpdateTaskPayload(form: TaskFormState): UpdateTaskRequest {
    return {
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        dueDate: toIsoDate(form.dueDate, "12:00:00.000Z") ?? null,
        assigneeId: form.assigneeId || null,
    };
}

export function validateTaskForm(
    form: TaskFormState,
    requireProjectId = false,
): string | undefined {
    return (
        (requireProjectId && !form.projectId
            ? "Please select a project."
            : undefined) ??
        validateRequired(form.title, "Task title") ??
        validateLength(form.title, "Task title", { min: 2, max: 200 }) ??
        validateLength(form.description, "Description", { max: 5000 })
    );
}

const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
    TODO: "To do",
    IN_PROGRESS: "In progress",
    IN_REVIEW: "In review",
    BLOCKED: "Blocked",
    DONE: "Done",
    CANCELLED: "Cancelled",
};

const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    CRITICAL: "Critical",
};

const TASK_STATUS_STYLES: Record<TaskStatus, string> = {
    TODO: "bg-slate-100 text-slate-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    IN_REVIEW: "bg-indigo-100 text-indigo-700",
    BLOCKED: "bg-red-100 text-red-700",
    DONE: "bg-emerald-100 text-emerald-700",
    CANCELLED: "bg-gray-200 text-gray-600",
};

const TASK_PRIORITY_STYLES: Record<TaskPriority, string> = {
    LOW: "bg-emerald-100 text-emerald-700",
    MEDIUM: "bg-amber-100 text-amber-700",
    HIGH: "bg-orange-100 text-orange-700",
    CRITICAL: "bg-red-100 text-red-700",
};

export const TASK_STATUS_OPTIONS = toSelectOptions(
    TASK_STATUSES,
    TASK_STATUS_LABELS,
);

export const TASK_PRIORITY_OPTIONS = toSelectOptions(
    TASK_PRIORITIES,
    TASK_PRIORITY_LABELS,
);

export function getTaskStatusStyle(status: string): string {
    return getStyleFromMap(TASK_STATUS_STYLES, status);
}

export function getTaskPriorityStyle(priority: string): string {
    return getStyleFromMap(TASK_PRIORITY_STYLES, priority);
}

export function formatTaskLabel(value: string): string {
    return (
        TASK_STATUS_LABELS[value as TaskStatus] ??
        TASK_PRIORITY_LABELS[value as TaskPriority] ??
        value.replaceAll("_", " ")
    );
}
