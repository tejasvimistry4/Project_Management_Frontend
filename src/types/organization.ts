import type { UserRole, UserStatus } from "@/types/auth";

export interface OrganizationBase {
    id: string;
    name: string;
    description: string | null;
    createdById: string;
    createdAt: string;
    updatedAt: string;
}

export interface Organization extends OrganizationBase {
    _count: {
        members: number;
        projects: number;
    };
}

export interface CreateOrganizationRequest {
    name: string;
    description?: string;
}

export interface UpdateOrganizationRequest {
    name?: string;
    description?: string;
}

export interface OrganizationMemberUser {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    status?: UserStatus;
}

export interface OrganizationMember {
    organizationId: string;
    userId: string;
    role: UserRole;
    joinedAt: string;
    user: OrganizationMemberUser;
}

export interface AddOrganizationMemberRequest {
    userId: string;
    role: UserRole;
}

export interface UpdateOrganizationMemberRoleRequest {
    role: UserRole;
}