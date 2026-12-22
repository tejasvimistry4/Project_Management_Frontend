import { getStyleFromMap } from "@/constants/issue";
import { AUDIT_ACTIONS } from "@/types/audit-log";

export const AUDIT_LOG_PAGE_LIMIT = 20;

export const AUDIT_ACTION_STYLES: Record<string, string> = {
    CREATE: "bg-emerald-100 text-emerald-700",
    UPDATE: "bg-amber-100 text-amber-800",
    DELETE: "bg-rose-100 text-rose-700",
    APPROVE: "bg-emerald-100 text-emerald-700",
    REJECT: "bg-rose-100 text-rose-700",
    ASSIGN: "bg-indigo-100 text-indigo-700",
    UNASSIGN: "bg-slate-100 text-slate-700",
    STATUS_CHANGE: "bg-sky-100 text-sky-700",
    LOGIN: "bg-indigo-50 text-indigo-700",
    LOGOUT: "bg-slate-100 text-slate-600",
    PASSWORD_RESET: "bg-amber-50 text-amber-700",
};

export const AUDIT_ACTION_OPTIONS = AUDIT_ACTIONS.map((action) => ({
    value: action,
    label: formatAuditAction(action),
}));

export const AUDIT_ENTITY_TYPE_OPTIONS = [
    { value: "PROJECT", label: "Project" },
    { value: "TASK", label: "Task" },
    { value: "ISSUE", label: "Issue" },
    { value: "MILESTONE", label: "Milestone" },
    { value: "TIME_ENTRY", label: "Time Entry" },
    { value: "COMMENT", label: "Comment" },
    { value: "ORGANIZATION", label: "Organization" },
    { value: "USER", label: "User" },
];

export function formatAuditAction(action: string): string {
    return action.replaceAll("_", " ");
}

export function getAuditActionStyle(action: string): string {
    return getStyleFromMap(AUDIT_ACTION_STYLES, action);
}
