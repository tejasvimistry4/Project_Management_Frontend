import type { PaginationMeta } from "@/types/api";

export type { PaginationMeta };

export const ISSUE_STATUSES = [
    "OPEN",
    "IN_PROGRESS",
    "IN_REVIEW",
    "RESOLVED",
    "CLOSED",
    "REOPENED",
] as const;

export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const ISSUE_SEVERITIES = [
    "LOW",
    "MEDIUM",
    "HIGH",
    "CRITICAL",
] as const;

export type IssueSeverity = (typeof ISSUE_SEVERITIES)[number];

export const ISSUE_PRIORITIES = [
    "LOW",
    "MEDIUM",
    "HIGH",
    "URGENT",
] as const;

export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];

export interface IssueUser {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
}

export interface IssueProject {
    id: string;
    name: string;
    organizationId: string;
}

export interface Issue {
    id: string;
    projectId: string;
    reporterId: string;
    assigneeId: string | null;
    title: string;
    description: string | null;
    severity: IssueSeverity;
    priority: IssuePriority;
    status: IssueStatus;
    createdAt: string;
    updatedAt: string;
    resolvedAt: string | null;
    deletedAt: string | null;
    reporter: IssueUser;
    assignee: IssueUser | null;
    project: IssueProject;
    _count: {
        comments: number;
        histories: number;
    };
}

export interface PaginatedIssues {
    data: Issue[];
    meta: PaginationMeta;
}

export interface IssueHistory {
    id: string;
    issueId: string;
    userId: string;
    action: string;
    oldValue: Record<string, unknown> | null;
    newValue: Record<string, unknown> | null;
    createdAt: string;
    user: IssueUser;
}

export interface IssueFilters {
    projectId?: string;
    reporterId?: string;
    assigneeId?: string;
    status?: IssueStatus;
    severity?: IssueSeverity;
    priority?: IssuePriority;
    search?: string;
    sortBy?:
        | "createdAt"
        | "updatedAt"
        | "severity"
        | "priority"
        | "status"
        | "title";
    sortOrder?: "asc" | "desc";
    page?: number;
    limit?: number;
    includeDeleted?: boolean;
}

export interface CreateIssueRequest {
    projectId: string;
    title: string;
    description?: string;
    severity: IssueSeverity;
    priority?: IssuePriority;
    status?: IssueStatus;
    assigneeId?: string;
}

export interface UpdateIssueRequest {
    title?: string;
    description?: string;
    severity?: IssueSeverity;
    priority?: IssuePriority;
    status?: IssueStatus;
    assigneeId?: string | null;
}

export interface UpdateIssueStatusRequest {
    status: IssueStatus;
}

export interface AssignIssueRequest {
    assigneeId?: string | null;
}

export interface DeleteIssueResponse {
    message: string;
    issueId: string;
}

export interface IssueFormState {
    projectId: string;
    title: string;
    description: string;
    severity: IssueSeverity;
    priority: IssuePriority;
    status: IssueStatus;
    assigneeId: string;
}