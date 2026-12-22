import type { PaginationMeta } from "@/types/api";
import type { AuditLog } from "@/types/audit-log";
import { createResourceStore } from "@/utils/store";

interface AuditLogData {
    logs: AuditLog[];
    meta: PaginationMeta | null;
    selectedLog: AuditLog | null;
    entityHistory: AuditLog[];
}

export const useAuditLogStore = createResourceStore<AuditLogData>({
    logs: [],
    meta: null,
    selectedLog: null,
    entityHistory: [],
});
