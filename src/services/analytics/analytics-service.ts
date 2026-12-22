import api from "@/services/api/axios";
import type {
    ProjectDashboardResponse,
    ProjectWorkloadResponse,
} from "@/types/analytics";

export const analyticsService = {
    async getProjectDashboard(
        projectId: string,
    ): Promise<ProjectDashboardResponse> {
        const response = await api.get<ProjectDashboardResponse>(
            `/analytics/projects/${projectId}/dashboard`,
        );
        return response.data;
    },

    async getProjectWorkload(
        projectId: string,
    ): Promise<ProjectWorkloadResponse> {
        const response = await api.get<ProjectWorkloadResponse>(
            `/analytics/projects/${projectId}/workload`,
        );
        return response.data;
    },
};
