import axios, {
    AxiosError,
    InternalAxiosRequestConfig,
} from "axios";

import { useAuthStore } from "@/store/auth.store";
import type { AuthTokens } from "@/types/auth";

interface RetryConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 15000,
});

api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
        const originalRequest = error.config as RetryConfig | undefined;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            originalRequest.url?.includes("/auth/login") ||
            originalRequest.url?.includes("/auth/refresh") ||
            originalRequest.url?.includes("/auth/logout")
        ) {
            return Promise.reject(error);
        }

        const { refreshToken, setTokens, clearSession } =
            useAuthStore.getState();

        if (!refreshToken) {
            clearSession();
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            if (!refreshPromise) {
                refreshPromise = axios
                    .post<AuthTokens>(
                        `${API_BASE_URL}/auth/refresh`,
                        { refreshToken },
                        { timeout: 15000 }
                    )
                    .then(({ data }) => {
                        if (!useAuthStore.getState().refreshToken) {
                            throw new Error("Session cleared during refresh");
                        }
                        setTokens(data);
                        return data.accessToken;
                    })
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            const newAccessToken = await refreshPromise;

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            clearSession();
            return Promise.reject(refreshError);
        }
    }
);

export default api;