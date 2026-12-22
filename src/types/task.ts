import type { PaginationMeta } from "@/types/api";

export type { PaginationMeta };

export const TASK_STATUSES = [
    "TODO",
    "IN_PROGRESS",
    "IN_REVIEW",
    "BLOCKED",
    "DONE",
    "CANCELLED",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = [
    "LOW",
    "MEDIUM",
    "HIGH",
    "CRITICAL",
] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface TaskUser {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
}

export interface TaskProject {
    id: string;
    name: string;
    organizationId: string;
}

export interface Task {
    id: string;
    projectId: string;
    assigneeId: string | null;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    createdAt: string;
    updatedAt: string;
    completedAt: string | null;
    deletedAt: string | null;
    assignee: TaskUser | null;
    project: TaskProject;
    _count: {
        comments: number;
        timeEntries: number;
        histories: number;
    };
}

export interface PaginatedTasks {
    data: Task[];
    meta: PaginationMeta;
}

export interface TaskHistory {
    id: string;
    taskId: string;
    userId: string;
    action: string;
    oldValue: Record<string, unknown> | null;
    newValue: Record<string, unknown> | null;
    createdAt: string;
    user: {
        id: string;
        name: string;
        email: string;
        role: string;
    };
}

export interface TaskFilters {
    projectId?: string;
    assigneeId?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    search?: string;
    dueDateFrom?: string;
    dueDateTo?: string;
    sortBy?:
    | "createdAt"
    | "updatedAt"
    | "dueDate"
    | "priority"
    | "status"
    | "title";
    sortOrder?: "asc" | "desc";
    page?: number;
    limit?: number;
    includeDeleted?: boolean;
}

export interface CreateTaskRequest {
    projectId: string;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string;
    assigneeId?: string;
}

export interface UpdateTaskRequest {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
    assigneeId?: string | null;
}

export interface UpdateTaskStatusRequest {
    status: TaskStatus;
}

export interface AssignTaskRequest {
    assigneeId?: string | null;
}

export interface DeleteTaskResponse {
    message: string;
    taskId: string;
}

export interface TaskFormState {
    projectId: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    assigneeId: string;
}