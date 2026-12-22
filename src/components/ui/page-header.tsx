import type { ReactNode } from "react";

interface PageHeaderProps {
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
}

/**
 * Reusable page header with title, optional description, and right-aligned actions.
 */
export default function PageHeader({
    title,
    description,
    actions,
    className = "",
}: PageHeaderProps) {
    return (
        <header
            className={`flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4 ${className}`}
        >
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 text-sm text-slate-500">{description}</p>
                )}
            </div>

            {actions && <div className="shrink-0">{actions}</div>}
        </header>
    );
}
