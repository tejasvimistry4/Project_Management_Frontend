import type { PaginationMeta } from "@/types/api";

export type { PaginationMeta };

export const MILESTONE_STATUSES = [
    "PLANNED",
    "IN_PROGRESS",
    "COMPLETED",
    "OVERDUE",
    "CANCELLED",
] as const;

export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export interface MilestoneProject {
    id: string;
    name: string;
    organizationId: string;
    status: string;
}

export interface MilestoneTask {
    milestoneId: string;
    taskId: string;
    task: {
        id: string;
        title: string;
        status: string;
        priority: string;
        dueDate: string | null;
        deletedAt: string | null;
        assignee: {
            id: string;
            name: string;
            email: string;
            role: string;
        } | null;
    };
}

export interface MilestoneProgress {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    completionPercentage: number;
    isOverdue: boolean;
    daysOverdue: number;
    tasksByStatus: Record<string, number>;
}

export interface Milestone {
    id: string;
    projectId: string;
    name: string;
    description: string | null;
    startDate: string | null;
    dueDate: string | null;
    status: MilestoneStatus;
    createdAt: string;
    updatedAt: string;
    project: MilestoneProject;
    tasks: MilestoneTask[];
    _count: {
        tasks: number;
    };
    progress: MilestoneProgress;
}

export interface PaginatedMilestones {
    data: Milestone[];
    meta: PaginationMeta;
}

export interface MilestoneFilters {
    projectId?: string;
    status?: MilestoneStatus;
    search?: string;
    isOverdue?: boolean;
    sortBy?:
        | "createdAt"
        | "updatedAt"
        | "startDate"
        | "dueDate"
        | "name"
        | "status";
    sortOrder?: "asc" | "desc";
    page?: number;
    limit?: number;
}

export interface CreateMilestoneRequest {
    projectId: string;
    name: string;
    description?: string;
    startDate?: string;
    dueDate?: string;
    status?: MilestoneStatus;
}

export interface UpdateMilestoneRequest {
    name?: string;
    description?: string;
    startDate?: string | null;
    dueDate?: string | null;
    status?: MilestoneStatus;
}

export interface LinkMilestoneTasksRequest {
    taskIds?: string[];
    taskId?: string;
}

export interface DeleteMilestoneResponse {
    message: string;
    milestoneId: string;
}

export interface UnlinkMilestoneTaskResponse {
    message: string;
    milestoneId: string;
    taskId: string;
}

export interface MilestoneFormState {
    projectId: string;
    name: string;
    description: string;
    startDate: string;
    dueDate: string;
    status: MilestoneStatus;
}