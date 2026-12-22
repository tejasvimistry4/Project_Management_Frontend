import { useEffect } from "react";

/**
 * Closes a floating element when the user clicks outside `containerSelector`,
 * presses Escape, or scrolls the page.
 */
export function useOutsideDismiss(
    isOpen: boolean,
    containerSelector: string,
    onDismiss: () => void,
) {
    useEffect(() => {
        if (!isOpen) return;

        function handlePointerDown(event: MouseEvent) {
            const target = event.target as HTMLElement | null;
            if (!target?.closest(containerSelector)) {
                onDismiss();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onDismiss();
            }
        }

        function handleScroll() {
            onDismiss();
        }

        window.addEventListener("mousedown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("scroll", handleScroll, true);

        return () => {
            window.removeEventListener("mousedown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("scroll", handleScroll, true);
        };
    }, [isOpen, containerSelector, onDismiss]);
}
