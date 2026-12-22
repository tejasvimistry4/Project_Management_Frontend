"use client";

import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

import Button from "@/components/ui/button";
import Modal from "@/components/ui/modal";

interface ConfirmModalProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;
    title: string;
    message: ReactNode;
    confirmText?: string;
    cancelText?: string;
    variant?: "danger" | "primary";
    loading?: boolean;
}

/**
 * Reusable confirmation modal for delete, archive, and destructive actions.
 */
export default function ConfirmModal({
    open,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "danger",
    loading = false,
}: ConfirmModalProps) {
    function handleClose() {
        if (loading) return;
        onClose();
    }

    return (
        <Modal
            isOpen={open}
            isLoading={loading}
            onClose={handleClose}
            title={title}
            size="md"
            footer={
                <>
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        disabled={loading}
                        className="w-full sm:w-auto"
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant={variant}
                        onClick={() => void onConfirm()}
                        loading={loading}
                        className="w-full sm:w-auto"
                    >
                        {confirmText}
                    </Button>
                </>
            }
        >
            <div className="flex items-start gap-3">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        variant === "danger"
                            ? "bg-red-50 text-red-600"
                            : "bg-indigo-50 text-indigo-600"
                    }`}
                >
                    <AlertTriangle size={18} />
                </div>

                <p className="pt-1 text-sm leading-relaxed text-slate-600">
                    {message}
                </p>
            </div>
        </Modal>
    );
}
