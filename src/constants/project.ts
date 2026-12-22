import { getUserRoleOptions } from "@/constants/auth";
import type { ProjectStatus } from "@/types/project";
import { PROJECT_ROLES } from "@/types/project-member";

export const PROJECT_ROLE_OPTIONS = getUserRoleOptions(PROJECT_ROLES);

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
    PLANNED: "Planned",
    ACTIVE: "Active",
    ON_HOLD: "On hold",
    COMPLETED: "Completed",
    ARCHIVED: "Archived",
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
    PLANNED: "bg-slate-100 text-slate-700",
    ACTIVE: "bg-emerald-100 text-emerald-700",
    ON_HOLD: "bg-amber-100 text-amber-700",
    COMPLETED: "bg-blue-100 text-blue-700",
    ARCHIVED: "bg-gray-200 text-gray-600",
};
