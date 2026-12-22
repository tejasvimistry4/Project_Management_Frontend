
"use client";

import React, {
    useCallback,
    useEffect,
    useId,
    type ReactNode,
} from "react";
import { X } from "lucide-react";

import Button from "@/components/ui/button";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full";

const SIZE_CLASSES: Record<ModalSize, string> = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    "3xl": "max-w-3xl",
    "4xl": "max-w-4xl",
    full: "max-w-5xl",
};

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    size?: ModalSize;
    title?: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    badge?: ReactNode;
    showCloseButton?: boolean;
    closeOnBackdropClick?: boolean;
    closeOnEsc?: boolean;
    isLoading?: boolean;
    header?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
    headerClassName?: string;
    footerClassName?: string;
    backdropClassName?: string;

}

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    size = "lg",
    title,
    description,
    icon,
    badge,
    showCloseButton = true,
    closeOnBackdropClick = true,
    closeOnEsc = true,
    isLoading = false,
    header,
    footer,
    children,
    className = "",
    bodyClassName = "",
    headerClassName = "",
    footerClassName = "",
    backdropClassName = "",
}) => {
    const titleId = useId();

    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (
                event.key === "Escape" &&
                closeOnEsc &&
                !isLoading
            ) {
                onClose();
            }
        },
        [closeOnEsc, isLoading, onClose]
    );

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    const handleBackdropClick = (
        event: React.MouseEvent<HTMLDivElement>
    ) => {
        if (
            event.target === event.currentTarget &&
            closeOnBackdropClick &&
            !isLoading
        ) {
            onClose();
        }
    };

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs ${backdropClassName}`}
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
        >
            <div
                className={`my-auto flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ${SIZE_CLASSES[size]} ${className}`}
                onClick={(event) => event.stopPropagation()}
            >
                {header ? (
                    header
                ) : (
                    <div className={`flex shrink-0 items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6 ${headerClassName}`}>
                        <div className="flex min-w-0 items-center gap-3">
                            {icon}
                            <div className="min-w-0">
                                {badge && <div className="mb-1">{badge}</div>}
                                {title && (
                                    <h2 id={titleId} className="truncate text-lg font-semibold text-slate-900">
                                        {title}
                                    </h2>
                                )}
                                {description && (
                                    <p className="mt-1 text-sm text-slate-500">
                                        {description}
                                    </p>
                                )}
                            </div>
                        </div>

                        {showCloseButton && (
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onClose}
                                disabled={isLoading}
                                aria-label="Close modal"
                            >
                                <X size={18} />
                            </Button>
                        )}
                    </div>
                )}

                <div className={`min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5 ${bodyClassName}`}>
                    {children}
                </div>

                {footer && (
                    <div className={`flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6 ${footerClassName}`}>
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Modal;
