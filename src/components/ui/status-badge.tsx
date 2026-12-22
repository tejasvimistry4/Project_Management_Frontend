interface StatusBadgeProps {
    label: string;
    styleClass?: string;
    size?: "sm" | "md";
    className?: string;
}

const sizeClasses: Record<NonNullable<StatusBadgeProps["size"]>, string> = {
    sm: "px-2.5 py-0.5 text-xs font-medium",
    md: "px-3 py-1 text-xs font-semibold",
};

/**
 * Reusable pill badge for displaying status labels with custom color classes.
 */
export default function StatusBadge({
    label,
    styleClass = "bg-slate-100 text-slate-700",
    size = "md",
    className = "",
}: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full ${sizeClasses[size]} ${styleClass} ${className}`.trim()}
        >
            {label}
        </span>
    );
}
