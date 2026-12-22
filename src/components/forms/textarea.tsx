import type { TextareaHTMLAttributes } from "react";

import FieldWrapper, {
    getFieldBorderClass,
    useFieldMeta,
    type BaseFieldProps,
} from "@/components/forms/field-wrapper";

interface TextareaProps
    extends TextareaHTMLAttributes<HTMLTextAreaElement>,
        BaseFieldProps {}

/**
 * Reusable multiline textarea field with label, hint, and error state.
 */
export default function Textarea({
    label,
    error,
    hint,
    containerClassName,
    id,
    className = "",
    rows = 3,
    ...props
}: TextareaProps) {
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
            <textarea
                {...ariaProps}
                rows={rows}
                className={`w-full resize-y rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${getFieldBorderClass(
                    error,
                )} ${className}`}
                {...props}
            />
        </FieldWrapper>
    );
}
