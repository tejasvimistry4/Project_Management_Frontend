"use client";

import Link from "next/link";
import {
    BarChart3,
    Bug,
    CheckCircle2,
    Clock3,
    Flag,
    RefreshCw,
    Users,
} from "lucide-react";

import Select from "@/components/forms/select";
import Table from "@/components/tables/table";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import EmptyState, { LoadingState } from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatWorkloadStatus,
    getWorkloadStatusStyle,
} from "@/constants/analytics";
import { useAnalytics } from "@/features/analytics/hooks/use-analytics";
import { formatDate, formatDateTime } from "@/utils/date";
import { getInitials } from "@/utils/string";

function BreakdownBars({
    title,
    counts,
    total,
    barClass = "bg-indigo-600",
}: {
    title: string;
    counts: Record<string, number>;
    total: number;
    barClass?: string;
}) {
    const entries = Object.entries(counts);

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            <div className="mt-4 space-y-3">
                {entries.length === 0 ? (
                    <p className="text-sm text-slate-500">No data available.</p>
                ) : (
                    entries.map(([label, count]) => {
                        const pct =
                            total > 0 ? Math.round((count / total) * 100) : 0;
                        return (
                            <div key={label} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-slate-700">
                                        {label.replaceAll("_", " ")}
                                    </span>
                                    <span className="text-slate-500">
                                        {count} ({pct}%)
                                    </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={`h-full rounded-full transition-all ${barClass}`}
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </section>
    );
}

export default function AnalyticsPage() {
    const {
        activeProjectId,
        dashboard,
        workload,
        state,
        projectOptions,
        ...actions
    } = useAnalytics();

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Project Analytics"
                description="Monitor task completion, open issues, milestones, logged hours, and team workload."
                actions={
                    <Button
                        variant="outline"
                        size="sm"
                        loading={state.loading}
                        onClick={actions.refresh}
                        leftIcon={<RefreshCw size={15} />}
                    >
                        Refresh
                    </Button>
                }
            />

            <Alert message={state.error} />

            <FilterBar>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <Select
                        size="sm"
                        aria-label="Select project"
                        value={activeProjectId}
                        onChange={(e) => actions.selectProject(e.target.value)}
                        disabled={state.projectsLoading || projectOptions.length === 0}
                        options={
                            projectOptions.length > 0
                                ? projectOptions
                                : [{ value: "", label: "No projects available" }]
                        }
                        containerClassName="w-full sm:w-64"
                    />

                    {dashboard && (
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span>
                                {dashboard.project.membersCount} members
                            </span>
                            {dashboard.project.startDate && (
                                <span>
                                    {formatDate(dashboard.project.startDate)} –{" "}
                                    {formatDate(dashboard.project.endDate)}
                                </span>
                            )}
                            <span className="text-slate-400">
                                Cached: {formatDateTime(dashboard.cachedAt)}
                            </span>
                        </div>
                    )}
                </div>
            </FilterBar>

            {state.loading ? (
                <LoadingState label="Loading project analytics..." />
            ) : !dashboard ? (
                <EmptyState
                    icon={<BarChart3 size={30} />}
                    title="No analytics available"
                    description="Create or select a project to view its analytics dashboard."
                />
            ) : (
                <>
                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            icon={<CheckCircle2 size={19} />}
                            label={`Tasks (${dashboard.tasks.completed}/${dashboard.tasks.total})`}
                            value={`${dashboard.tasks.completionPercentage}%`}
                        />
                        <StatCard
                            icon={<Bug size={19} />}
                            label={`Open Issues (${dashboard.issues.resolved} resolved)`}
                            value={`${dashboard.issues.open} / ${dashboard.issues.total}`}
                        />
                        <StatCard
                            icon={<Flag size={19} />}
                            label={`Milestones (${dashboard.milestones.overdue} overdue)`}
                            value={`${dashboard.milestones.completed} / ${dashboard.milestones.total}`}
                        />
                        <StatCard
                            icon={<Clock3 size={19} />}
                            label={`Hours (${dashboard.timeTracking.approvedHours}h approved)`}
                            value={`${dashboard.timeTracking.totalHours}h`}
                        />
                    </section>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <BreakdownBars
                            title="Tasks by Status"
                            counts={dashboard.tasks.byStatus}
                            total={dashboard.tasks.total}
                            barClass="bg-indigo-600"
                        />
                        <BreakdownBars
                            title="Tasks by Priority"
                            counts={dashboard.tasks.byPriority}
                            total={dashboard.tasks.total}
                            barClass="bg-amber-500"
                        />
                        <BreakdownBars
                            title="Issues by Status"
                            counts={dashboard.issues.byStatus}
                            total={dashboard.issues.total}
                            barClass="bg-rose-500"
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <BreakdownBars
                            title="Milestones by Status"
                            counts={dashboard.milestones.byStatus}
                            total={dashboard.milestones.total}
                            barClass="bg-emerald-500"
                        />

                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                            <h2 className="text-base font-semibold text-slate-900">
                                Time Tracking Breakdown
                            </h2>
                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                {[
                                    {
                                        label: "Total Logged",
                                        value: `${dashboard.timeTracking.totalHours}h`,
                                        tone: "text-slate-900",
                                    },
                                    {
                                        label: "Approved Hours",
                                        value: `${dashboard.timeTracking.approvedHours}h`,
                                        tone: "text-emerald-700",
                                    },
                                    {
                                        label: "Pending Approval",
                                        value: `${dashboard.timeTracking.pendingHours}h`,
                                        tone: "text-amber-700",
                                    },
                                    {
                                        label: "Draft Hours",
                                        value: `${dashboard.timeTracking.draftHours}h`,
                                        tone: "text-slate-600",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5"
                                    >
                                        <p className="text-xs font-medium text-slate-500">
                                            {item.label}
                                        </p>
                                        <p
                                            className={`mt-1 text-xl font-bold ${item.tone}`}
                                        >
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <section className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Users size={18} className="text-slate-500" />
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Team Workload
                                </h2>
                            </div>
                            <Link
                                href={`/projects/${dashboard.project.id}`}
                                className="text-sm font-medium text-indigo-600 hover:underline"
                            >
                                View project →
                            </Link>
                        </div>

                        <Table
                            data={workload?.members ?? []}
                            getRowKey={(member) => member.userId}
                            loading={state.loading}
                            columns={[
                                {
                                    key: "member",
                                    header: "Member",
                                    render: (member) => (
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                                                {getInitials(member.name)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900">
                                                    {member.name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {member.email}
                                                </p>
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    key: "role",
                                    header: "Role",
                                    render: (member) => (
                                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                            {member.projectRole.replaceAll(
                                                "_",
                                                " ",
                                            )}
                                        </span>
                                    ),
                                },
                                {
                                    key: "activeTasks",
                                    header: "Active Tasks",
                                    numeric: true,
                                    render: (member) => member.activeTasksCount,
                                },
                                {
                                    key: "completedTasks",
                                    header: "Completed",
                                    numeric: true,
                                    render: (member) =>
                                        member.completedTasksCount,
                                },
                                {
                                    key: "issues",
                                    header: "Issues",
                                    numeric: true,
                                    render: (member) =>
                                        member.assignedIssuesCount,
                                },
                                {
                                    key: "hours",
                                    header: "Logged / Approved",
                                    numeric: true,
                                    render: (member) => (
                                        <span className="text-sm text-slate-700">
                                            <span className="font-semibold text-slate-900">
                                                {member.totalLoggedHours}h
                                            </span>{" "}
                                            / {member.approvedLoggedHours}h
                                        </span>
                                    ),
                                },
                                {
                                    key: "status",
                                    header: "Workload",
                                    render: (member) => (
                                        <StatusBadge
                                            label={formatWorkloadStatus(
                                                member.workloadStatus,
                                            )}
                                            styleClass={getWorkloadStatusStyle(
                                                member.workloadStatus,
                                            )}
                                            size="sm"
                                        />
                                    ),
                                },
                            ]}
                            emptyState={
                                <EmptyState
                                    icon={<Users size={28} />}
                                    title="No team members"
                                    description="Add members to this project to view workload distribution."
                                />
                            }
                        />
                    </section>
                </>
            )}
        </div>
    );
}
