import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

import Alert from "@/components/ui/alert";

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

/**
 * Reusable empty-state placeholder for tables, lists, and sections.
 */
export default function EmptyState({
    icon,
    title,
    description,
    action,
    className = "",
}: EmptyStateProps) {
    return (
        <div
            className={`rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center ${className}`}
        >
            {icon && (
                <div className="mx-auto flex justify-center text-slate-400">
                    {icon}
                </div>
            )}

            <h3
                className={`${icon ? "mt-3" : ""} text-base font-semibold text-slate-900`}
            >
                {title}
            </h3>

            {description && (
                <p className="mt-1 text-sm text-slate-500">{description}</p>
            )}

            {action && (
                <div className="mt-4 flex justify-center">{action}</div>
            )}
        </div>
    );
}

/**
 * Centered loading spinner for detail pages.
 */
export function LoadingState({ label = "Loading..." }: { label?: string }) {
    return (
        <div className="flex min-h-[45vh] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
            <span className="ml-3 text-sm text-slate-500">{label}</span>
        </div>
    );
}

interface NotFoundStateProps {
    message: string;
    backHref: string;
    backLabel: string;
}

/**
 * Fallback view for missing or inaccessible detail records.
 */
export function NotFoundState({
    message,
    backHref,
    backLabel,
}: NotFoundStateProps) {
    return (
        <div className="space-y-4">
            <Alert message={message} />
            <Link
                href={backHref}
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
            >
                <ArrowLeft size={16} />
                {backLabel}
            </Link>
        </div>
    );
}
