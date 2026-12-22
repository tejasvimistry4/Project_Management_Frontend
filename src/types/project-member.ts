import type { UserRole, UserStatus } from "@/types/auth";

export const PROJECT_ROLES = [
    "PROJECT_MANAGER",
    "TEAM_LEAD",
    "DEVELOPER",
    "VIEWER",
] as const;

export type ProjectRole = (typeof PROJECT_ROLES)[number];

export interface ProjectMember {
    projectId: string;
    userId: string;
    projectRole: ProjectRole;
    joinedAt: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: UserRole;
        status: UserStatus;
    };
}

export interface AddProjectMemberRequest {
    userId: string;
    role: ProjectRole;
}

export interface UpdateProjectMemberRoleRequest {
    role: ProjectRole;
}