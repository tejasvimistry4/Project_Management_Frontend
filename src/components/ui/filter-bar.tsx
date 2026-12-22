import type { ReactNode } from "react";

interface FilterBarProps {
    children: ReactNode;
    className?: string;
}

/**
 * Reusable card container for search and filter controls above a list or table.
 */
export default function FilterBar({
    children,
    className = "",
}: FilterBarProps) {
    return (
        <div
            className={`rounded-xl border border-slate-200 bg-white p-3 shadow-xs ${className}`}
        >
            {children}
        </div>
    );
}
