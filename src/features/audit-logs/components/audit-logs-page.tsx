"use client";

import { Eye, History, Loader2, ScrollText, X } from "lucide-react";

import SearchInput from "@/components/forms/search-input";
import Select from "@/components/forms/select";
import Table from "@/components/tables/table";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import ListToolbar from "@/components/ui/list-toolbar";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatAuditAction,
    getAuditActionStyle,
} from "@/constants/auditLog";
import {
    useAuditLogs,
    type AuditLogTab,
} from "@/features/audit-logs/hooks/use-auditlogs";
import { formatDateTime } from "@/utils/date";
import { getInitials } from "@/utils/string";

const TABS: { key: AuditLogTab; label: string }[] = [
    { key: "all", label: "All Logs" },
    { key: "my", label: "My Activity" },
    { key: "project", label: "Project Logs" },
];

function summarizeMetadata(metadata: Record<string, unknown> | null): string {
    if (!metadata) return "—";
    const entries = Object.entries(metadata).slice(0, 3);
    if (entries.length === 0) return "—";
    return entries.map(([k, v]) => `${k}: ${String(v)}`).join(" · ");
}

export default function AuditLogsPage() {
    const {
        activeTab,
        logs,
        meta,
        selectedLog,
        entityHistory,
        summaryText,
        effectiveProjectId,
        dataState,
        queryState,
        detailModal,
        options,
        ...actions
    } = useAuditLogs();

    const hasActiveFilters = Boolean(
        queryState.search ||
            queryState.actionFilter !== "ALL" ||
            queryState.entityTypeFilter !== "ALL" ||
            queryState.projectId !== "ALL" ||
            queryState.startDate ||
            queryState.endDate,
    );

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Audit Logs"
                description="Track system-wide activity, user actions, and entity change history."
            />

            <Alert message={dataState.error} />

            <FilterBar>
                <div className="space-y-3">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="inline-flex h-9 self-start rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            {TABS.map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => actions.setActiveTab(tab.key)}
                                    className={`h-full rounded-md px-3.5 text-xs font-semibold transition ${
                                        activeTab === tab.key
                                            ? "bg-white text-slate-900 shadow-xs"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {activeTab === "project" && (
                            <Select
                                size="sm"
                                aria-label="Select project"
                                value={effectiveProjectId}
                                onChange={(e) =>
                                    actions.setFilter(
                                        "projectId",
                                        e.target.value,
                                    )
                                }
                                options={
                                    options.projects.length > 0
                                        ? options.projects
                                        : [
                                              {
                                                  value: "",
                                                  label: "No projects available",
                                              },
                                          ]
                                }
                                containerClassName="w-full sm:w-64"
                            />
                        )}

                        {activeTab === "all" && hasActiveFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={actions.clearFilters}
                                leftIcon={<X size={14} />}
                            >
                                Clear filters
                            </Button>
                        )}
                    </div>

                    {activeTab === "all" && (
                        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
                            <SearchInput
                                value={queryState.search}
                                onChange={(value) =>
                                    actions.setFilter("search", value)
                                }
                                placeholder="Search logs..."
                                aria-label="Search audit logs"
                            />

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
                                <Select
                                    size="sm"
                                    aria-label="Filter by action"
                                    value={queryState.actionFilter}
                                    onChange={(e) =>
                                        actions.setFilter(
                                            "actionFilter",
                                            e.target.value,
                                        )
                                    }
                                    options={options.actions}
                                    containerClassName="lg:w-40"
                                />
                                <Select
                                    size="sm"
                                    aria-label="Filter by entity type"
                                    value={queryState.entityTypeFilter}
                                    onChange={(e) =>
                                        actions.setFilter(
                                            "entityTypeFilter",
                                            e.target.value,
                                        )
                                    }
                                    options={options.entityTypes}
                                    containerClassName="lg:w-40"
                                />
                                <Select
                                    size="sm"
                                    aria-label="Filter by project"
                                    value={queryState.projectId}
                                    onChange={(e) =>
                                        actions.setFilter(
                                            "projectId",
                                            e.target.value,
                                        )
                                    }
                                    options={options.projectFilters}
                                    containerClassName="lg:w-44"
                                />
                                <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/40 px-3 text-xs font-medium text-slate-500">
                                    <span>From</span>
                                    <input
                                        type="date"
                                        aria-label="Start date"
                                        value={queryState.startDate}
                                        onChange={(e) =>
                                            actions.setFilter(
                                                "startDate",
                                                e.target.value,
                                            )
                                        }
                                        className="bg-transparent text-sm font-normal text-slate-700 outline-none"
                                    />
                                </label>
                                <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/40 px-3 text-xs font-medium text-slate-500">
                                    <span>To</span>
                                    <input
                                        type="date"
                                        aria-label="End date"
                                        value={queryState.endDate}
                                        onChange={(e) =>
                                            actions.setFilter(
                                                "endDate",
                                                e.target.value,
                                            )
                                        }
                                        className="bg-transparent text-sm font-normal text-slate-700 outline-none"
                                    />
                                </label>
                            </div>
                        </div>
                    )}
                </div>
            </FilterBar>

            <ListToolbar
                summary={summaryText}
                onRefresh={actions.refresh}
                loading={dataState.loading}
            />

            <Table
                data={logs}
                getRowKey={(log) => log.id}
                loading={dataState.loading}
                columns={[
                    {
                        key: "user",
                        header: "Actor",
                        render: (log) => (
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                                    {getInitials(log.user.name)}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-900">
                                        {log.user.name}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {log.user.email}
                                    </p>
                                </div>
                            </div>
                        ),
                    },
                    {
                        key: "action",
                        header: "Action",
                        render: (log) => (
                            <StatusBadge
                                label={formatAuditAction(log.action)}
                                styleClass={getAuditActionStyle(log.action)}
                                size="sm"
                            />
                        ),
                    },
                    {
                        key: "entity",
                        header: "Entity",
                        render: (log) => (
                            <div>
                                <span className="text-xs font-semibold text-slate-800">
                                    {log.entityType}
                                </span>
                                <p className="font-mono text-[11px] text-slate-400">
                                    {log.entityId.slice(0, 8)}…
                                </p>
                            </div>
                        ),
                    },
                    {
                        key: "metadata",
                        header: "Details",
                        render: (log) => (
                            <span className="line-clamp-1 max-w-xs text-xs text-slate-600">
                                {summarizeMetadata(log.metadata)}
                            </span>
                        ),
                    },
                    {
                        key: "createdAt",
                        header: "Timestamp",
                        nowrap: true,
                        render: (log) => (
                            <span className="text-xs text-slate-500">
                                {formatDateTime(log.createdAt)}
                            </span>
                        ),
                    },
                    {
                        key: "inspect",
                        header: "",
                        align: "right",
                        render: (log) => (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => void actions.openLogDetails(log)}
                                leftIcon={<Eye size={14} />}
                            >
                                Inspect
                            </Button>
                        ),
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={<ScrollText className="h-9 w-9 text-slate-300" />}
                        title="No audit logs found"
                        description="Activity records will appear here as actions are performed."
                    />
                }
            />

            <Pagination
                meta={meta}
                page={queryState.page}
                loading={dataState.loading}
                onPageChange={actions.setPage}
            />

            <Modal
                isOpen={detailModal.isOpen}
                onClose={actions.closeDetailModal}
                title="Audit Log Details"
                description={
                    selectedLog
                        ? `${selectedLog.entityType} · ${formatAuditAction(selectedLog.action)}`
                        : ""
                }
                size="lg"
            >
                {detailModal.loading ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading audit details...
                    </div>
                ) : (
                    <div className="space-y-5">
                        <Alert message={detailModal.error} />

                        {selectedLog && (
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                    <span className="font-medium text-slate-900">
                                        {selectedLog.user.name} (
                                        {selectedLog.user.email})
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        {formatDateTime(selectedLog.createdAt)}
                                    </span>
                                </div>
                                <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                                    {JSON.stringify(
                                        selectedLog.metadata ?? {},
                                        null,
                                        2,
                                    )}
                                </pre>
                            </div>
                        )}

                        <div className="space-y-2">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                                <History size={15} className="text-slate-500" />
                                Entity Audit History ({entityHistory.length})
                            </div>
                            {entityHistory.length === 0 ? (
                                <p className="text-xs text-slate-500">
                                    No additional history found for this entity.
                                </p>
                            ) : (
                                <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
                                    {entityHistory.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs"
                                        >
                                            <div>
                                                <span className="font-semibold text-slate-800">
                                                    {formatAuditAction(
                                                        item.action,
                                                    )}
                                                </span>{" "}
                                                <span className="text-slate-500">
                                                    by {item.user.name}
                                                </span>
                                            </div>
                                            <span className="shrink-0 text-slate-400">
                                                {formatDateTime(item.createdAt)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
