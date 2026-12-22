import api from "@/services/api/axios";
import type {
    AssignIssueRequest,
    CreateIssueRequest,
    DeleteIssueResponse,
    Issue,
    IssueFilters,
    IssueHistory,
    PaginatedIssues,
    UpdateIssueRequest,
    UpdateIssueStatusRequest,
} from "@/types/issue";

export const issueService = {
    async getIssues(filters: IssueFilters = {}): Promise<PaginatedIssues> {
        const response = await api.get<PaginatedIssues>("/issues", {
            params: filters,
        });
        return response.data;
    },

    async getIssue(issueId: string): Promise<Issue> {
        const response = await api.get<Issue>(`/issues/${issueId}`);
        return response.data;
    },

    async createIssue(data: CreateIssueRequest): Promise<Issue> {
        const response = await api.post<Issue>("/issues", data);
        return response.data;
    },

    async updateIssue(
        issueId: string,
        data: UpdateIssueRequest,
    ): Promise<Issue> {
        const response = await api.patch<Issue>(`/issues/${issueId}`, data);
        return response.data;
    },

    async updateIssueStatus(
        issueId: string,
        data: UpdateIssueStatusRequest,
    ): Promise<Issue> {
        const response = await api.patch<Issue>(
            `/issues/${issueId}/status`,
            data,
        );
        return response.data;
    },

    async assignIssue(
        issueId: string,
        data: AssignIssueRequest,
    ): Promise<Issue> {
        const response = await api.patch<Issue>(
            `/issues/${issueId}/assign`,
            data,
        );
        return response.data;
    },

    async deleteIssue(issueId: string): Promise<DeleteIssueResponse> {
        const response = await api.delete<DeleteIssueResponse>(
            `/issues/${issueId}`,
        );
        return response.data;
    },

    async getIssueHistory(issueId: string): Promise<IssueHistory[]> {
        const response = await api.get<IssueHistory[]>(
            `/issues/${issueId}/history`,
        );
        return response.data;
    },
};
