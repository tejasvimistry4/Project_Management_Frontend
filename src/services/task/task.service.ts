import api from "@/services/api/axios";
import type {
    AssignTaskRequest,
    CreateTaskRequest,
    DeleteTaskResponse,
    PaginatedTasks,
    Task,
    TaskFilters,
    TaskHistory,
    UpdateTaskRequest,
    UpdateTaskStatusRequest,
} from "@/types/task";

export const taskService = {
    async getTasks(filters: TaskFilters = {}): Promise<PaginatedTasks> {
        const response = await api.get<PaginatedTasks>("/tasks", {
            params: filters,
        });
        return response.data;
    },

    async getTask(taskId: string): Promise<Task> {
        const response = await api.get<Task>(`/tasks/${taskId}`);
        return response.data;
    },

    async createTask(data: CreateTaskRequest): Promise<Task> {
        const response = await api.post<Task>("/tasks", data);
        return response.data;
    },

    async updateTask(
        taskId: string,
        data: UpdateTaskRequest,
    ): Promise<Task> {
        const response = await api.patch<Task>(`/tasks/${taskId}`, data);
        return response.data;
    },

    async updateTaskStatus(
        taskId: string,
        data: UpdateTaskStatusRequest,
    ): Promise<Task> {
        const response = await api.patch<Task>(
            `/tasks/${taskId}/status`,
            data,
        );
        return response.data;
    },

    async assignTask(
        taskId: string,
        data: AssignTaskRequest,
    ): Promise<Task> {
        const response = await api.patch<Task>(
            `/tasks/${taskId}/assign`,
            data,
        );
        return response.data;
    },

    async deleteTask(taskId: string): Promise<DeleteTaskResponse> {
        const response = await api.delete<DeleteTaskResponse>(
            `/tasks/${taskId}`,
        );
        return response.data;
    },

    async getTaskHistory(taskId: string): Promise<TaskHistory[]> {
        const response = await api.get<TaskHistory[]>(
            `/tasks/${taskId}/history`,
        );
        return response.data;
    },
};
