export type CommentEntityType = "TASK" | "ISSUE";

export type CommentSortOrder = "asc" | "desc";

export interface CommentUser {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
}

export interface CommentEntitySummary {
    id: string;
    title: string;
    projectId: string;
}

export interface Comment {
    id: string;
    userId: string;
    taskId: string | null;
    issueId: string | null;
    entityType: CommentEntityType | string;
    content: string;
    createdAt: string;
    updatedAt: string;
    user: CommentUser;
    task: CommentEntitySummary | null;
    issue: CommentEntitySummary | null;
}

export interface CreateCommentRequest {
    entityType: CommentEntityType;
    taskId?: string;
    issueId?: string;
    content: string;
}

export interface UpdateCommentRequest {
    content: string;
}

export interface CommentQueryParams {
    entityType?: CommentEntityType;
    taskId?: string;
    issueId?: string;
    sortOrder?: CommentSortOrder;
    page?: number;
    limit?: number;
}

export interface CommentHistoryQueryParams {
    action?: string;
    userId?: string;
    sortOrder?: CommentSortOrder;
    page?: number;
    limit?: number;
}

export interface CommentPaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface PaginatedComments {
    data: Comment[];
    meta: CommentPaginationMeta;
}

export interface CommentHistoryUser {
    id: string;
    name: string;
    email: string;
    role: string;
}

export interface CommentHistory {
    id: string;
    taskId: string | null;
    issueId: string | null;
    userId: string;
    action: string;
    oldValue: Record<string, unknown> | null;
    newValue: Record<string, unknown> | null;
    createdAt: string;
    user: CommentHistoryUser;
}

export interface PaginatedCommentHistory {
    data: CommentHistory[];
    meta: CommentPaginationMeta;
}

export interface DeleteCommentResponse {
    message: string;
    commentId: string;
}