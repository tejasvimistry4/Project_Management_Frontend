import type { MessageResponse } from "@/types/api";

export type { MessageResponse };

export const USER_ROLES = [
    "ADMIN",
    "PROJECT_MANAGER",
    "TEAM_LEAD",
    "DEVELOPER",
    "VIEWER",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    status: UserStatus;
    createdAt: string;
}

export interface RegisterRequest {
    email: string;
    name: string;
    password: string;
    role: UserRole;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    tokenType: "Bearer";
}

export type RegisterResponse = User;

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    token: string;
    newPassword: string;
}