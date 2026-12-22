import api from "@/services/api/axios";
import type {
    Comment,
    CommentHistoryQueryParams,
    CommentQueryParams,
    CreateCommentRequest,
    DeleteCommentResponse,
    PaginatedCommentHistory,
    PaginatedComments,
    UpdateCommentRequest,
} from "@/types/comment";

export const commentService = {
    async createComment(data: CreateCommentRequest): Promise<Comment> {
        const response = await api.post<Comment>("/comments", data);
        return response.data;
    },

    async getComments(
        params: CommentQueryParams = {},
    ): Promise<PaginatedComments> {
        const response = await api.get<PaginatedComments>("/comments", {
            params,
        });
        return response.data;
    },

    async getTaskComments(
        taskId: string,
        params: Omit<CommentQueryParams, "entityType" | "taskId" | "issueId"> = {},
    ): Promise<PaginatedComments> {
        const response = await api.get<PaginatedComments>(
            `/comments/task/${taskId}`,
            { params },
        );
        return response.data;
    },

    async getIssueComments(
        issueId: string,
        params: Omit<CommentQueryParams, "entityType" | "taskId" | "issueId"> = {},
    ): Promise<PaginatedComments> {
        const response = await api.get<PaginatedComments>(
            `/comments/issue/${issueId}`,
            { params },
        );
        return response.data;
    },

    async getTaskCommentHistory(
        taskId: string,
        params: CommentHistoryQueryParams = {},
    ): Promise<PaginatedCommentHistory> {
        const response = await api.get<PaginatedCommentHistory>(
            `/comments/history/task/${taskId}`,
            { params },
        );
        return response.data;
    },

    async getIssueCommentHistory(
        issueId: string,
        params: CommentHistoryQueryParams = {},
    ): Promise<PaginatedCommentHistory> {
        const response = await api.get<PaginatedCommentHistory>(
            `/comments/history/issue/${issueId}`,
            { params },
        );
        return response.data;
    },

    async getComment(commentId: string): Promise<Comment> {
        const response = await api.get<Comment>(`/comments/${commentId}`);
        return response.data;
    },

    async updateComment(
        commentId: string,
        data: UpdateCommentRequest,
    ): Promise<Comment> {
        const response = await api.patch<Comment>(
            `/comments/${commentId}`,
            data,
        );
        return response.data;
    },

    async deleteComment(commentId: string): Promise<DeleteCommentResponse> {
        const response = await api.delete<DeleteCommentResponse>(
            `/comments/${commentId}`,
        );
        return response.data;
    },
};
