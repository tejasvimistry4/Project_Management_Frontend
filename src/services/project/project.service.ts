import api from "@/services/api/axios";
import type { MessageResponse } from "@/types/api";
import type {
    CreateProjectRequest,
    Project,
    ProjectFilters,
    UpdateProjectRequest,
} from "@/types/project";
import type {
    AddProjectMemberRequest,
    ProjectMember,
    UpdateProjectMemberRoleRequest,
} from "@/types/project-member";
export const projectService = {
    async getProjects(filters: ProjectFilters = {}): Promise<Project[]> {
        const response = await api.get<Project[]>("/projects", {
            params: filters,
        });

        return response.data;
    },

    async getProject(projectId: string): Promise<Project> {
        const response = await api.get<Project>(`/projects/${projectId}`);
        return response.data;
    },

    async createProject(data: CreateProjectRequest): Promise<Project> {
        const response = await api.post<Project>("/projects", data);
        return response.data;
    },

    async updateProject(
        projectId: string,
        data: UpdateProjectRequest,
    ): Promise<Project> {
        const response = await api.patch<Project>(
            `/projects/${projectId}`,
            data,
        );
        return response.data;
    },

    async getProjectMembers(projectId: string): Promise<ProjectMember[]> {
        const response = await api.get<ProjectMember[]>(
            `/projects/${projectId}/members`,
        );

        return response.data;
    },

    async addProjectMember(
        projectId: string,
        data: AddProjectMemberRequest,
    ): Promise<ProjectMember> {
        const response = await api.post<ProjectMember>(
            `/projects/${projectId}/members`,
            data,
        );

        return response.data;
    },

    async updateProjectMemberRole(
        projectId: string,
        userId: string,
        data: UpdateProjectMemberRoleRequest,
    ): Promise<ProjectMember> {
        const response = await api.patch<ProjectMember>(
            `/projects/${projectId}/members/${userId}`,
            data,
        );

        return response.data;
    },

    async removeProjectMember(
        projectId: string,
        userId: string,
    ): Promise<MessageResponse> {
        const response = await api.delete<MessageResponse>(
            `/projects/${projectId}/members/${userId}`,
        );

        return response.data;
    },

    async deleteProject(projectId: string): Promise<MessageResponse> {
        const response = await api.delete<MessageResponse>(
            `/projects/${projectId}`,
        );
        return response.data;
    },

    async archiveProject(projectId: string): Promise<Project> {
        const response = await api.patch<Project>(
            `/projects/${projectId}/archive`,
        );
        return response.data;
    },

    async unarchiveProject(projectId: string): Promise<Project> {
        const response = await api.patch<Project>(
            `/projects/${projectId}/unarchive`,
        );
        return response.data;
    },
};