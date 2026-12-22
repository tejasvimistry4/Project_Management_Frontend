"use client";

import {
    BarChart3,
    CheckCircle2,
    Clock3,
    FileEdit,
    Send,
    XCircle,
} from "lucide-react";

import Input from "@/components/forms/input";
import Select from "@/components/forms/select";
import Alert from "@/components/ui/alert";
import EmptyState, { LoadingState } from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import { TimeTrackingNav } from "@/features/time-tracking/components/time-tracking-page";
import { useTimeSummary } from "@/features/time-tracking/hooks/use-timetracking";
import { formatDate } from "@/utils/date";

export default function TimeSummaryPage() {
    const { tab, filters, state, options, ...actions } = useTimeSummary();

    const activeSummary =
        tab === "user" ? state.userSummary : state.projectSummary;

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Time Summary"
                description="Analyze logged hours across projects, tasks, and team members."
            />

            <TimeTrackingNav />

            <Alert message={state.error} />

            <FilterBar>
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        <button
                            type="button"
                            onClick={() => actions.setTab("user")}
                            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                                tab === "user"
                                    ? "bg-white text-slate-900 shadow-xs"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            User Summary
                        </button>
                        <button
                            type="button"
                            onClick={() => actions.setTab("project")}
                            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                                tab === "project"
                                    ? "bg-white text-slate-900 shadow-xs"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            Project Summary
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
                        {tab === "user" && (
                            <Select
                                size="sm"
                                aria-label="Select user"
                                value={filters.userId}
                                onChange={(e) =>
                                    actions.setFilter("userId", e.target.value)
                                }
                                options={options.users}
                                containerClassName="lg:w-44"
                            />
                        )}
                        <Select
                            size="sm"
                            aria-label="Select project"
                            value={
                                tab === "project"
                                    ? filters.effectiveProjectId
                                    : filters.projectId
                            }
                            onChange={(e) =>
                                actions.setFilter("projectId", e.target.value)
                            }
                            options={
                                tab === "user"
                                    ? [
                                          { value: "", label: "All projects" },
                                          ...options.projects,
                                      ]
                                    : options.projects
                            }
                            containerClassName="lg:w-48"
                        />
                        <Select
                            size="sm"
                            aria-label="Filter by status"
                            value={filters.status}
                            onChange={(e) =>
                                actions.setFilter("status", e.target.value)
                            }
                            options={options.statuses}
                            containerClassName="lg:w-40"
                        />
                        <Input
                            type="date"
                            aria-label="Start date"
                            title="From date"
                            value={filters.startDate}
                            onChange={(e) =>
                                actions.setFilter("startDate", e.target.value)
                            }
                            className="h-9 py-1.5 text-xs"
                            containerClassName="lg:w-40"
                        />
                        <Input
                            type="date"
                            aria-label="End date"
                            title="To date"
                            value={filters.endDate}
                            onChange={(e) =>
                                actions.setFilter("endDate", e.target.value)
                            }
                            className="h-9 py-1.5 text-xs"
                            containerClassName="lg:w-40"
                        />
                    </div>
                </div>
            </FilterBar>

            {state.loading ? (
                <LoadingState label="Loading summary..." />
            ) : !activeSummary ? (
                <EmptyState
                    icon={<BarChart3 size={28} />}
                    title="No summary data"
                    description="Select a project or adjust your date range."
                />
            ) : (
                <>
                    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <StatCard
                            icon={<Clock3 size={18} />}
                            label="Total Hours"
                            value={`${activeSummary.totalHours}h`}
                        />
                        <StatCard
                            icon={<FileEdit size={18} />}
                            label="Draft"
                            value={`${activeSummary.hoursByStatus.DRAFT}h`}
                        />
                        <StatCard
                            icon={<Send size={18} />}
                            label="Submitted"
                            value={`${activeSummary.hoursByStatus.SUBMITTED}h`}
                        />
                        <StatCard
                            icon={<CheckCircle2 size={18} />}
                            label="Approved"
                            value={`${activeSummary.hoursByStatus.APPROVED}h`}
                        />
                        <StatCard
                            icon={<XCircle size={18} />}
                            label="Rejected"
                            value={`${activeSummary.hoursByStatus.REJECTED}h`}
                        />
                    </section>

                    <div className="grid gap-6 lg:grid-cols-2">
                        {tab === "user" && state.userSummary ? (
                            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                                <h2 className="text-base font-semibold text-slate-900">
                                    Project Breakdown
                                </h2>
                                <div className="mt-4 space-y-3">
                                    {state.userSummary.projectBreakdown
                                        .length === 0 ? (
                                        <p className="text-sm text-slate-500">
                                            No hours logged.
                                        </p>
                                    ) : (
                                        state.userSummary.projectBreakdown.map(
                                            (item) => (
                                                <div
                                                    key={item.projectId}
                                                    className="space-y-1.5 text-sm"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-medium text-slate-800">
                                                            {item.projectName}
                                                        </span>
                                                        <span className="text-xs font-medium text-slate-600">
                                                            {item.totalHours}h (
                                                            {item.percentage}%)
                                                        </span>
                                                    </div>
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                                        <div
                                                            className="h-full rounded-full bg-indigo-600 transition-all"
                                                            style={{
                                                                width: `${Math.min(100, item.percentage)}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    )}
                                </div>
                            </section>
                        ) : state.projectSummary ? (
                            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                                <h2 className="text-base font-semibold text-slate-900">
                                    Team Member Breakdown
                                </h2>
                                <div className="mt-4 space-y-3">
                                    {state.projectSummary.userBreakdown
                                        .length === 0 ? (
                                        <p className="text-sm text-slate-500">
                                            No hours logged.
                                        </p>
                                    ) : (
                                        state.projectSummary.userBreakdown.map(
                                            (item) => (
                                                <div
                                                    key={item.userId}
                                                    className="space-y-1.5 text-sm"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="font-medium text-slate-800">
                                                                {item.userName}
                                                            </p>
                                                            <p className="text-xs text-slate-400">
                                                                {item.email}
                                                            </p>
                                                        </div>
                                                        <span className="text-xs font-medium text-slate-700">
                                                            {item.totalHours}h (
                                                            {item.percentage}%)
                                                        </span>
                                                    </div>
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                                        <div
                                                            className="h-full rounded-full bg-emerald-500 transition-all"
                                                            style={{
                                                                width: `${Math.min(100, item.percentage)}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    )}
                                </div>
                            </section>
                        ) : null}

                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                            <h2 className="text-base font-semibold text-slate-900">
                                Task Breakdown
                            </h2>
                            <div className="mt-4 space-y-3">
                                {activeSummary.taskBreakdown.length === 0 ? (
                                    <p className="text-sm text-slate-500">
                                        No task hours recorded.
                                    </p>
                                ) : (
                                    activeSummary.taskBreakdown.map((item) => (
                                        <div
                                            key={item.taskId}
                                            className="flex items-center justify-between text-sm"
                                        >
                                            <span className="truncate pr-4 font-medium text-slate-800">
                                                {item.taskTitle}
                                            </span>
                                            <span className="shrink-0 text-slate-600">
                                                {item.totalHours}h
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>

                    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                        <h2 className="text-base font-semibold text-slate-900">
                            Daily Trend
                        </h2>
                        <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-4">
                            {(tab === "user"
                                ? state.userSummary?.dailyDistribution ?? []
                                : state.projectSummary?.dailyTrend ?? []
                            ).map((point) => (
                                <div
                                    key={point.date}
                                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-sm"
                                >
                                    <span className="text-slate-600">
                                        {formatDate(point.date)}
                                    </span>
                                    <span className="font-semibold text-slate-900">
                                        {point.hours}h
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}
