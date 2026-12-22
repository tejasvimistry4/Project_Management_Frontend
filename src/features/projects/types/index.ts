import type { Project, ProjectStatus } from "@/types/project";

export interface ProjectFormState {
    organizationId: string;
    name: string;
    description: string;
    status: ProjectStatus;
    startDate: string;
    endDate: string;
}

export interface ProjectConfirmAction {
    type: "delete" | "archive";
    project: Project;
}

export {
    PROJECT_STATUSES,
    type CreateProjectRequest,
    type Project,
    type ProjectFilters,
    type ProjectStatus,
    type UpdateProjectRequest,
} from "@/types/project";

export {
    PROJECT_ROLES,
    type AddProjectMemberRequest,
    type ProjectMember,
    type ProjectRole,
    type UpdateProjectMemberRoleRequest,
} from "@/types/project-member";
