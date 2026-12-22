"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import Button from "@/components/ui/button";
import type { PaginationMeta } from "@/types/api";

interface PaginationProps {
    meta: PaginationMeta | null | undefined;
    page: number;
    loading?: boolean;
    onPageChange: (nextPage: number) => void;
    className?: string;
}

/**
 * Reusable pagination bar for paginated list views.
 */
export default function Pagination({
    meta,
    page,
    loading = false,
    onPageChange,
    className = "",
}: PaginationProps) {
    if (!meta || meta.totalPages <= 1) return null;

    return (
        <div
            className={`flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 ${className}`}
        >
            <span>
                Page {meta.page} of {meta.totalPages}
            </span>
            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!meta.hasPreviousPage || loading}
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    leftIcon={<ChevronLeft size={15} />}
                >
                    Previous
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!meta.hasNextPage || loading}
                    onClick={() => onPageChange(page + 1)}
                    rightIcon={<ChevronRight size={15} />}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}
