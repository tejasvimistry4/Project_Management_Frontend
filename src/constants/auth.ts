import { USER_ROLES, type UserRole } from "@/types/auth";

export const DEFAULT_USER_ROLE: UserRole = "DEVELOPER";

const USER_ROLE_LABELS: Record<UserRole, string> = {
    ADMIN: "ADMIN",
    PROJECT_MANAGER: "PROJECT MANAGER",
    TEAM_LEAD: "TEAM LEAD",
    DEVELOPER: "DEVELOPER",
    VIEWER: "VIEWER",
};

function formatUserRole(role: UserRole): string {
    return USER_ROLE_LABELS[role] ?? role.replaceAll("_", " ");
}

interface UserRoleOption<T extends UserRole = UserRole> {
    value: T;
    label: string;
}

export function getUserRoleOptions<T extends UserRole = UserRole>(
    roles: readonly T[] = USER_ROLES as unknown as readonly T[],
): UserRoleOption<T>[] {
    return roles.map((role) => ({
        value: role,
        label: formatUserRole(role),
    }));
}

export const USER_ROLE_OPTIONS = getUserRoleOptions(USER_ROLES);
