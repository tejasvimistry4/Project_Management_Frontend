import type { ReactNode } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import EmptyState from "@/components/ui/empty-state";

export type TableAlign = "left" | "center" | "right";

const alignClasses: Record<TableAlign, string> = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
};

export interface TableColumn<T> {
    key: string;
    header: ReactNode;
    align?: TableAlign;
    nowrap?: boolean;
    numeric?: boolean;
    headerClassName?: string;
    cellClassName?: string;
    render: (row: T, index: number) => ReactNode;
}

interface TableProps<T> {
    data: T[];
    columns: TableColumn<T>[];
    getRowKey: (row: T, index: number) => string;
    loading?: boolean;
    emptyState?: ReactNode;
    onRowClick?: (row: T, index: number) => void;
    rowClassName?: string | ((row: T, index: number) => string);
    className?: string;
    tableClassName?: string;
}

/**
 * Reusable prop-driven data table supporting loading, empty state,
 * column alignment, and clickable rows.
 */
export function Table<T>({
    data,
    columns,
    getRowKey,
    loading = false,
    emptyState,
    onRowClick,
    rowClassName,
    className = "",
    tableClassName = "",
}: TableProps<T>) {
    if (loading) {
        return (
            <div className="flex min-h-48 items-center justify-center rounded-xl border border-slate-200 bg-white">
                <Loader2 className="animate-spin text-indigo-600" size={28} />
            </div>
        );
    }

    if (data.length === 0) {
        return emptyState ?? <EmptyState title="No records found." />;
    }

    return (
        <div
            className={`overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs ${className}`.trim()}
        >
            <div className="overflow-x-auto">
                <table
                    className={`w-full border-collapse text-left text-sm ${tableClassName}`.trim()}
                >
                    <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-slate-500">
                        <tr>
                            {columns.map((column) => {
                                const resolvedAlign =
                                    column.align ??
                                    (column.numeric ? "right" : "left");

                                return (
                                    <th
                                        key={column.key}
                                        scope="col"
                                        className={`whitespace-nowrap px-4 py-3 ${alignClasses[resolvedAlign]} ${column.headerClassName ?? ""}`.trim()}
                                    >
                                        {column.header}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 bg-white">
                        {data.map((row, rowIndex) => {
                            const extraRowClass =
                                typeof rowClassName === "function"
                                    ? rowClassName(row, rowIndex)
                                    : (rowClassName ?? "");

                            return (
                                <tr
                                    key={getRowKey(row, rowIndex)}
                                    onClick={
                                        onRowClick
                                            ? () => onRowClick(row, rowIndex)
                                            : undefined
                                    }
                                    className={`transition-colors hover:bg-slate-50/70 ${onRowClick ? "cursor-pointer" : ""} ${extraRowClass}`.trim()}
                                >
                                    {columns.map((column) => {
                                        const resolvedAlign =
                                            column.align ??
                                            (column.numeric ? "right" : "left");

                                        return (
                                            <td
                                                key={column.key}
                                                className={`px-4 py-3.5 align-middle text-slate-700 ${alignClasses[resolvedAlign]} ${column.nowrap ? "whitespace-nowrap" : ""} ${column.numeric ? "tabular-nums" : ""} ${column.cellClassName ?? ""}`.trim()}
                                            >
                                                {column.render(row, rowIndex)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

interface TableTitleCellProps {
    title: string;
    description?: string | null;
    href?: string;
    fallbackDescription?: string;
}

/**
 * Reusable primary cell content with truncated title (optional link) and subtitle.
 */
export function TableTitleCell({
    title,
    description,
    href,
}: TableTitleCellProps) {
    return (
        <div className="max-w-xs">
            {href ? (
                <Link
                    href={href}
                    className="block truncate font-medium text-slate-900 transition hover:text-indigo-600"
                >
                    {title}
                </Link>
            ) : (
                <p className="truncate font-medium text-slate-900">{title}</p>
            )}

        </div>
    );
}

export default Table;
