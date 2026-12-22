import api from "@/services/api/axios";
import type {
    AuditLog,
    AuditLogQueryParams,
    EntityAuditLogsResponse,
    PaginatedAuditLogs,
} from "@/types/audit-log";

export const auditLogService = {
    async getAuditLogs(
        params: AuditLogQueryParams = {},
    ): Promise<PaginatedAuditLogs> {
        const response = await api.get<PaginatedAuditLogs>("/audit-logs", {
            params,
        });
        return response.data;
    },

    async getMyActivity(
        params: Pick<AuditLogQueryParams, "page" | "limit"> = {},
    ): Promise<PaginatedAuditLogs> {
        const response = await api.get<PaginatedAuditLogs>(
            "/audit-logs/my-activity",
            { params },
        );
        return response.data;
    },

    async getProjectAuditLogs(
        projectId: string,
        params: Pick<AuditLogQueryParams, "page" | "limit"> = {},
    ): Promise<PaginatedAuditLogs> {
        const response = await api.get<PaginatedAuditLogs>(
            `/audit-logs/projects/${projectId}`,
            { params },
        );
        return response.data;
    },

    async getEntityAuditLogs(
        entityType: string,
        entityId: string,
    ): Promise<EntityAuditLogsResponse> {
        const response = await api.get<EntityAuditLogsResponse>(
            `/audit-logs/entities/${entityType}/${entityId}`,
        );
        return response.data;
    },

    async getAuditLog(id: string): Promise<AuditLog> {
        const response = await api.get<AuditLog>(`/audit-logs/${id}`);
        return response.data;
    },
};
