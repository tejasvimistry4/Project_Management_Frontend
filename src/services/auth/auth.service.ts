import api from "@/services/api/axios";

import type { MessageResponse } from "@/types/api";
import type {
    AuthTokens,
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    RegisterResponse,
    ResetPasswordRequest,
    User,
} from "@/types/auth";

export const authService = {
    async register(data: RegisterRequest): Promise<RegisterResponse> {
        const response = await api.post<RegisterResponse>(
            "/auth/register",
            data,
        );

        return response.data;
    },

    async login(data: LoginRequest): Promise<AuthTokens> {
        const response = await api.post<AuthTokens>("/auth/login", data);

        return response.data;
    },

    async refresh(refreshToken: string): Promise<AuthTokens> {
        const response = await api.post<AuthTokens>("/auth/refresh", {
            refreshToken,
        });

        return response.data;
    },

    async logout(refreshToken: string): Promise<MessageResponse> {
        const response = await api.post<MessageResponse>("/auth/logout", {
            refreshToken,
        });

        return response.data;
    },

    async getCurrentUser(): Promise<User> {
        const response = await api.get<User>("/users/me");

        return response.data;
    },

    async forgotPassword(
        data: ForgotPasswordRequest,
    ): Promise<MessageResponse & { resetToken?: string }> {
        const response = await api.post<
            MessageResponse & { resetToken?: string }
        >("/auth/forgot-password", data);

        return response.data;
    },

    async resetPassword(
        data: ResetPasswordRequest,
    ): Promise<MessageResponse> {
        const response = await api.post<MessageResponse>(
            "/auth/reset-password",
            data,
        );

        return response.data;
    },
};