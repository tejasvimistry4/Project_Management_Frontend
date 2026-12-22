export const PROJECT_STATUSES = [
    "PLANNED",
    "ACTIVE",
    "ON_HOLD",
    "COMPLETED",
    "ARCHIVED",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
    id: string;
    organizationId: string;
    createdById: string;
    name: string;
    description: string | null;
    status: ProjectStatus;
    startDate: string | null;
    endDate: string | null;
    createdAt: string;
    updatedAt: string;
    archivedAt: string | null;
    organization: {
        id: string;
        name: string;
    };
    createdBy: {
        id: string;
        name: string;
        email: string;
    };
    members: {
        projectRole: string;
        joinedAt: string;
    }[];
    _count: {
        members: number;
        tasks: number;
        issues: number;
        milestones: number;
    };
}

export interface CreateProjectRequest {
    organizationId: string;
    name: string;
    description?: string;
    status?: ProjectStatus;
    startDate?: string;
    endDate?: string;
}

export interface UpdateProjectRequest {
    name?: string;
    description?: string;
    status?: ProjectStatus;
    startDate?: string;
    endDate?: string;
}

export interface ProjectFilters {
    organizationId?: string;
    status?: ProjectStatus;
    search?: string;
    includeArchived?: boolean;
}