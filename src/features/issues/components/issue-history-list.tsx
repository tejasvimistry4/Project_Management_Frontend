"use client";

import { History } from "lucide-react";

import Alert from "@/components/ui/alert";
import EmptyState from "@/components/ui/empty-state";
import { formatIssueLabel } from "@/constants/issue";
import { formatDateTime } from "@/utils/date";
import {
    formatHistoryValues,
    isCommentHistoryEntry,
} from "@/utils/history";
import type { IssueHistory } from "@/types/issue";

interface IssueHistoryListProps {
    history: IssueHistory[];
    historyError?: string;
    memberNamesById: Map<string, string>;
}

const formatIssueHistoryField = (key: string, item: unknown) =>
    key === "status" || key === "severity" || key === "priority"
        ? formatIssueLabel(String(item))
        : null;

/**
 * Displays chronological audit history entries for an issue.
 */
export default function IssueHistoryList({
    history,
    historyError = "",
    memberNamesById,
}: IssueHistoryListProps) {
    const issueHistory = history.filter(
        (entry) => !isCommentHistoryEntry(entry),
    );

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
                <History size={18} className="text-slate-500" />
                <h2 className="text-base font-semibold text-slate-900">
                    Activity history
                </h2>
            </div>

            <Alert message={historyError} />

            {issueHistory.length === 0 ? (
                <EmptyState
                    icon={<History size={28} />}
                    title="No history recorded"
                    description="Changes to this issue will appear here."
                />
            ) : (
                <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto pr-2">
                    {issueHistory.map((entry) => (
                        <li
                            key={entry.id}
                            className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                        >
                            <div className="space-y-1 text-sm">
                                <p className="font-medium text-slate-900">
                                    {entry.user.name}{" "}
                                    <span className="font-normal text-slate-500">
                                        ({entry.action.toLowerCase().replaceAll("_", " ")})
                                    </span>
                                </p>
                                {entry.oldValue && (
                                    <p className="text-xs text-slate-500">
                                        From:{" "}
                                        {formatHistoryValues(
                                            entry.oldValue,
                                            memberNamesById,
                                            formatIssueHistoryField,
                                        )}
                                    </p>
                                )}
                                {entry.newValue && (
                                    <p className="text-xs text-slate-700">
                                        To:{" "}
                                        {formatHistoryValues(
                                            entry.newValue,
                                            memberNamesById,
                                            formatIssueHistoryField,
                                        )}
                                    </p>
                                )}
                            </div>

                            <time className="shrink-0 text-xs text-slate-400">
                                {formatDateTime(entry.createdAt)}
                            </time>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
