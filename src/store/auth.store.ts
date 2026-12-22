import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { AuthTokens, User } from "@/types/auth";

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;

    setSession: (tokens: AuthTokens, user: User) => void;
    setTokens: (tokens: AuthTokens) => void;
    setUser: (user: User) => void;
    clearSession: () => void;
}

const initialState = {
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
} satisfies Pick<
    AuthState,
    "user" | "accessToken" | "refreshToken" | "isAuthenticated"
>;

const tokenState = (tokens: AuthTokens) => ({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    isAuthenticated: true,
});

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            ...initialState,

            setSession: (tokens, user) =>
                set({
                    user,
                    ...tokenState(tokens),
                }),

            setTokens: (tokens) => set(tokenState(tokens)),

            setUser: (user) => set({ user }),

            clearSession: () => set(initialState),
        }),
        {
            name: "project-management-auth",
            storage: createJSONStorage(() => sessionStorage),
            partialize: (state) => ({
                user: state.user,
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
                isAuthenticated: state.isAuthenticated,
            }),
        },
    ),
);