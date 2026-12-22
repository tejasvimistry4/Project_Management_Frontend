import api from "@/services/api/axios";
import type {
    CreateMilestoneRequest,
    DeleteMilestoneResponse,
    LinkMilestoneTasksRequest,
    Milestone,
    MilestoneFilters,
    PaginatedMilestones,
    UnlinkMilestoneTaskResponse,
    UpdateMilestoneRequest,
} from "@/types/milestone";

export const milestoneService = {
    async getMilestones(
        filters: MilestoneFilters = {},
    ): Promise<PaginatedMilestones> {
        const response = await api.get<PaginatedMilestones>("/milestones", {
            params: filters,
        });
        return response.data;
    },

    async getMilestone(milestoneId: string): Promise<Milestone> {
        const response = await api.get<Milestone>(`/milestones/${milestoneId}`);
        return response.data;
    },

    async createMilestone(data: CreateMilestoneRequest): Promise<Milestone> {
        const response = await api.post<Milestone>("/milestones", data);
        return response.data;
    },

    async updateMilestone(
        milestoneId: string,
        data: UpdateMilestoneRequest,
    ): Promise<Milestone> {
        const response = await api.patch<Milestone>(
            `/milestones/${milestoneId}`,
            data,
        );
        return response.data;
    },

    async deleteMilestone(
        milestoneId: string,
    ): Promise<DeleteMilestoneResponse> {
        const response = await api.delete<DeleteMilestoneResponse>(
            `/milestones/${milestoneId}`,
        );
        return response.data;
    },

    async linkTasks(
        milestoneId: string,
        data: LinkMilestoneTasksRequest,
    ): Promise<Milestone> {
        const response = await api.post<Milestone>(
            `/milestones/${milestoneId}/tasks`,
            data,
        );
        return response.data;
    },

    async unlinkTask(
        milestoneId: string,
        taskId: string,
    ): Promise<UnlinkMilestoneTaskResponse> {
        const response = await api.delete<UnlinkMilestoneTaskResponse>(
            `/milestones/${milestoneId}/tasks/${taskId}`,
        );
        return response.data;
    },
};
