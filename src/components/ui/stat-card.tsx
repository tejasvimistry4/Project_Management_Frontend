import type { ReactNode } from "react";

interface StatCardProps {
    icon: ReactNode;
    label: string;
    value: number | string;
    className?: string;
}

/**
 * Reusable metric summary card displaying a label, icon, and value.
 */
export default function StatCard({
    icon,
    label,
    value,
    className = "",
}: StatCardProps) {
    return (
        <div
            className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`.trim()}
        >
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{label}</p>
                <span className="text-indigo-600">{icon}</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
        </div>
    );
}
