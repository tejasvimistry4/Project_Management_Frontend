import type { InputHTMLAttributes, ReactNode } from "react";

import FieldWrapper, {
    getFieldBorderClass,
    useFieldMeta,
    type BaseFieldProps,
} from "@/components/forms/field-wrapper";

interface InputProps
    extends InputHTMLAttributes<HTMLInputElement>,
        BaseFieldProps {
    leftElement?: ReactNode;
    rightElement?: ReactNode;
}

export default function Input({
    label,
    error,
    hint,
    containerClassName,
    leftElement,
    rightElement,
    id,
    className = "",
    ...props
}: InputProps) {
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
                {leftElement && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        {leftElement}
                    </span>
                )}

                <input
                    {...ariaProps}
                    className={`w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${getFieldBorderClass(
                        error,
                    )} ${leftElement ? "pl-10" : ""} ${
                        rightElement ? "pr-10" : ""
                    } ${className}`}
                    {...props}
                />

                {rightElement && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                        {rightElement}
                    </span>
                )}
            </div>
        </FieldWrapper>
    );
}
