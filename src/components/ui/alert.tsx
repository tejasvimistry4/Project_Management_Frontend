import type { ReactNode } from "react";

type AlertVariant = "error" | "success" | "warning" | "info";

interface AlertProps {
    variant?: AlertVariant;
    children?: ReactNode;
    message?: string;
    className?: string;
}

const variantStyles: Record<AlertVariant, string> = {
    error: "border-red-200 bg-red-50 text-red-700",
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    info: "border-blue-200 bg-blue-50 text-blue-700",
};

export default function Alert({
    variant = "error",
    children,
    message,
    className = "",
}: AlertProps) {
    const content = children ?? message;
    if (!content) return null;

    return (
        <div
            role={variant === "error" ? "alert" : "status"}
            className={`rounded-lg border px-3 py-2 text-sm ${variantStyles[variant]} ${className}`}
        >
            {content}
        </div>
    );
}
