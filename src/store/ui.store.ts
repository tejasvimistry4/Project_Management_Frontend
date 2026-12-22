import { create } from "zustand";

interface UiState {
    mobileMenuOpen: boolean;

    setMobileMenuOpen: (open: boolean) => void;
    toggleMobileMenu: () => void;
    closeMobileMenu: () => void;
}

const initialState = {
    mobileMenuOpen: false,
} satisfies Pick<UiState, "mobileMenuOpen">;

export const useUiStore = create<UiState>()((set) => ({
    ...initialState,

    setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
    toggleMobileMenu: () =>
        set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),
    closeMobileMenu: () => set(initialState),
}));
