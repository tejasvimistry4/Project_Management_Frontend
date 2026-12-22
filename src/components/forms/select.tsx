import type { SelectHTMLAttributes, ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import FieldWrapper, {
    getFieldBorderClass,
    useFieldMeta,
    type BaseFieldProps,
} from "@/components/forms/field-wrapper";

type SelectSize = "sm" | "md";

export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}

interface SelectProps
    extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size">,
        BaseFieldProps {
    size?: SelectSize;
    options?: readonly SelectOption[];
    children?: ReactNode;
}

const sizeClasses: Record<SelectSize, string> = {
    sm: "h-9 border-slate-200 bg-slate-50/40 pl-3 pr-8 text-sm text-slate-700",
    md: "border-slate-300 bg-white pl-4 pr-10 py-3 text-sm text-slate-900",
};

export default function Select({
    label,
    error,
    hint,
    size = "md",
    containerClassName = "",
    options,
    children,
    id,
    className = "",
    ...props
}: SelectProps) {
    const { fieldId, messageId, ariaProps } = useFieldMeta(id, error, hint);

    return (
        <FieldWrapper
            fieldId={fieldId}
            messageId={messageId}
            label={label}
            required={props.required}
            error={error}
            hint={hint}
            containerClassName={containerClassName}
        >
            <div className="relative">
                <select
                    {...ariaProps}
                    className={`w-full appearance-none rounded-lg border outline-none transition focus:bg-white focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
                        sizeClasses[size]
                    } ${getFieldBorderClass(error, "")} ${className}`}
                    {...props}
                >
                    {children}
                    {options?.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                            disabled={option.disabled}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

                <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
            </div>
        </FieldWrapper>
    );
}