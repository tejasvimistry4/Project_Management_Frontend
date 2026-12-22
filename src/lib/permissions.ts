import type { UserRole } from "@/types/auth";
import type { ProjectMember, ProjectRole } from "@/types/project-member";

export type EffectiveProjectRole = ProjectRole | "ADMIN";

const PROJECT_MANAGEMENT_ROLES: readonly UserRole[] = [
    "ADMIN",
    "PROJECT_MANAGER",
];

const PROJECT_MANAGER_OR_ADMIN_ROLES: readonly EffectiveProjectRole[] = [
    "ADMIN",
    "PROJECT_MANAGER",
];

const TASK_STATUS_UPDATE_ROLES: readonly EffectiveProjectRole[] = [
    "ADMIN",
    "PROJECT_MANAGER",
    "TEAM_LEAD",
    "DEVELOPER",
];

const ISSUE_CREATE_ROLES: readonly EffectiveProjectRole[] = [
    "ADMIN",
    "PROJECT_MANAGER",
    "DEVELOPER",
];

function hasAnyRole<T extends string>(
    role: T | null | undefined,
    allowedRoles: readonly T[],
): boolean {
    if (!role) return false;
    return allowedRoles.includes(role);
}

function isProjectManagerOrAdmin(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return hasAnyRole(role, PROJECT_MANAGER_OR_ADMIN_ROLES);
}

export function isAdmin(role: UserRole | null | undefined): boolean {
    return role === "ADMIN";
}

export function canManageProjects(role: UserRole | null | undefined): boolean {
    return hasAnyRole(role, PROJECT_MANAGEMENT_ROLES);
}

export function canManageProjectMembers(
    userRole: UserRole | null | undefined,
    isOrgAdmin: boolean,
    members: ProjectMember[],
    userId: string | null | undefined,
): boolean {
    if (isAdmin(userRole) || isOrgAdmin) return true;
    if (!userId) return false;

    return members.some(
        (member) =>
            member.userId === userId &&
            member.projectRole === "PROJECT_MANAGER",
    );
}

export function getEffectiveProjectRole(
    userRole: UserRole | null | undefined,
    members:
        | readonly ProjectMember[]
        | readonly { projectRole: string }[]
        | undefined,
    userId: string | null | undefined,
    isOrgAdmin = false,
): EffectiveProjectRole | null {
    if (isAdmin(userRole) || isOrgAdmin) return "ADMIN";
    if (!members || members.length === 0) return null;

    const first = members[0];
    if ("userId" in first) {
        if (!userId) return null;
        const found = (members as readonly ProjectMember[]).find(
            (m) => m.userId === userId,
        );
        return found?.projectRole ?? null;
    }

    return (first.projectRole as ProjectRole) ?? null;
}

export function canCreateTask(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return isProjectManagerOrAdmin(role);
}

export function canEditTask(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return isProjectManagerOrAdmin(role);
}

export function canAssignTask(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return isProjectManagerOrAdmin(role);
}

export function canDeleteTask(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return isProjectManagerOrAdmin(role);
}

export function canUpdateTaskStatus(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return hasAnyRole(role, TASK_STATUS_UPDATE_ROLES);
}

export function canCreateIssue(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return hasAnyRole(role, ISSUE_CREATE_ROLES);
}

export function canEditIssue(
    role: EffectiveProjectRole | null | undefined,
    assigneeId: string | null | undefined,
    userId: string | null | undefined,
): boolean {
    if (isProjectManagerOrAdmin(role)) return true;
    if (role === "DEVELOPER") {
        return Boolean(userId && assigneeId === userId);
    }
    return false;
}

export function canUpdateIssueStatus(
    role: EffectiveProjectRole | null | undefined,
    assigneeId: string | null | undefined,
    userId: string | null | undefined,
): boolean {
    return canEditIssue(role, assigneeId, userId);
}

export function canAssignIssue(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return isProjectManagerOrAdmin(role);
}

export function canDeleteIssue(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return isProjectManagerOrAdmin(role);
}

const MILESTONE_MANAGEMENT_ROLES: readonly EffectiveProjectRole[] = [
    "ADMIN",
    "PROJECT_MANAGER",
    "TEAM_LEAD",
];

export function canManageMilestones(
    role: EffectiveProjectRole | null | undefined,
): boolean {
    return hasAnyRole(role, MILESTONE_MANAGEMENT_ROLES);
}
