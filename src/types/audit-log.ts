import type { PaginationMeta } from "@/types/api";

export const AUDIT_ACTIONS = [
    "CREATE",
    "UPDATE",
    "DELETE",
    "ASSIGN",
    "UNASSIGN",
    "STATUS_CHANGE",
    "LOGIN",
    "LOGOUT",
    "PASSWORD_RESET",
    "APPROVE",
    "REJECT",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export interface AuditLogUser {
    id: string;
    name: string;
    email: string;
    role: string;
}

export interface AuditLog {
    id: string;
    userId: string;
    entityType: string;
    entityId: string;
    action: AuditAction | string;
    metadata: Record<string, unknown> | null;
    createdAt: string;
    user: AuditLogUser;
}

export interface PaginatedAuditLogs {
    data: AuditLog[];
    meta: PaginationMeta;
}

export interface AuditLogQueryParams {
    page?: number;
    limit?: number;
    userId?: string;
    action?: AuditAction;
    entityType?: string;
    entityId?: string;
    projectId?: string;
    organizationId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
}

export interface EntityAuditLogsResponse {
    entityType: string;
    entityId: string;
    history: AuditLog[];
}
