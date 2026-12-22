import { useId } from "react";
import type { ReactNode } from "react";

export interface BaseFieldProps {
    label?: string;
    error?: string;
    hint?: string;
    containerClassName?: string;
}

interface FieldWrapperProps extends BaseFieldProps {
    fieldId: string;
    messageId: string;
    required?: boolean;
    children: ReactNode;
}

export function useFieldMeta(
    id: string | undefined,
    error: string | undefined,
    hint: string | undefined,
) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const messageId = `${fieldId}-message`;

    return {
        fieldId,
        messageId,
        ariaProps: {
            id: fieldId,
            "aria-invalid": Boolean(error),
            "aria-describedby": error || hint ? messageId : undefined,
        },
    };
}

export function getFieldBorderClass(
    error: string | undefined,
    defaultBorderClass = "border-slate-300",
): string {
    return error
        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
        : `${defaultBorderClass} focus:border-indigo-500 focus:ring-indigo-100`.trim();
}

export default function FieldWrapper({
    fieldId,
    messageId,
    label,
    required,
    error,
    hint,
    containerClassName = "",
    children,
}: FieldWrapperProps) {
    return (
        <div className={`w-full ${containerClassName}`.trim()}>
            {label && (
                <label
                    htmlFor={fieldId}
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    {label}
                    {required && (
                        <span className="ml-1 text-red-500" aria-hidden="true">
                            *
                        </span>
                    )}
                </label>
            )}

            {children}

            {(error || hint) && (
                <p
                    id={messageId}
                    className={`mt-1.5 text-xs ${
                        error ? "text-red-600" : "text-slate-500"
                    }`}
                >
                    {error ?? hint}
                </p>
            )}
        </div>
    );
}
