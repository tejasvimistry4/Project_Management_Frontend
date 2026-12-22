"use client";

import Link from "next/link";
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileEdit,
    RotateCcw,
    Send,
    XCircle,
} from "lucide-react";

import Select from "@/components/forms/select";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import EmptyState, { LoadingState } from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import PageHeader from "@/components/ui/page-header";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatTimesheetLabel,
    getTimesheetStatusStyle,
} from "@/constants/time-tracking";
import { TimeTrackingNav } from "@/features/time-tracking/components/time-tracking-page";
import { useTimesheets } from "@/features/time-tracking/hooks/use-timetracking";
import { formatDate } from "@/utils/date";
import type { HoursByStatus } from "@/types/time-entry";

function StatusHoursGrid({
    totalHours,
    hoursByStatus,
}: {
    totalHours: number;
    hoursByStatus: HoursByStatus;
}) {
    return (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard
                icon={<Clock3 size={18} />}
                label="Total Hours"
                value={`${totalHours}h`}
            />
            <StatCard
                icon={<FileEdit size={18} />}
                label="Draft"
                value={`${hoursByStatus.DRAFT}h`}
            />
            <StatCard
                icon={<Send size={18} />}
                label="Submitted"
                value={`${hoursByStatus.SUBMITTED}h`}
            />
            <StatCard
                icon={<CheckCircle2 size={18} />}
                label="Approved"
                value={`${hoursByStatus.APPROVED}h`}
            />
            <StatCard
                icon={<XCircle size={18} />}
                label="Rejected"
                value={`${hoursByStatus.REJECTED}h`}
            />
        </section>
    );
}

export default function TimesheetsPage() {
    const {
        viewMode,
        filters,
        state,
        draftIds,
        submittedIds,
        projectOptions,
        ...actions
    } = useTimesheets();

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Timesheets"
                description="Review daily and weekly logged hours and submit them for Team Lead approval."
                actions={
                    <div className="flex flex-wrap gap-2">
                        {submittedIds.length > 0 && (
                            <Button
                                variant="outline"
                                loading={state.submitting}
                                onClick={() =>
                                    void actions.handleRecallTimesheet()
                                }
                                leftIcon={<RotateCcw size={16} />}
                            >
                                Recall ({submittedIds.length})
                            </Button>
                        )}
                        {draftIds.length > 0 && (
                            <Button
                                loading={state.submitting}
                                onClick={() =>
                                    void actions.handleSubmitTimesheet()
                                }
                                leftIcon={<Send size={16} />}
                            >
                                Submit ({draftIds.length})
                            </Button>
                        )}
                    </div>
                }
            />

            <TimeTrackingNav />

            <Alert message={state.error} />

            <FilterBar>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            {(["weekly", "daily"] as const).map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => actions.setViewMode(mode)}
                                    className={`h-full rounded-md px-3.5 text-xs font-semibold capitalize transition ${
                                        viewMode === mode
                                            ? "bg-white text-slate-900 shadow-xs"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>

                        {viewMode === "daily" ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/40 px-3 text-xs font-medium text-slate-500">
                                    <span>Date</span>
                                    <input
                                        type="date"
                                        aria-label="Select date"
                                        value={filters.date}
                                        onChange={(e) =>
                                            actions.setDate(e.target.value)
                                        }
                                        className="bg-transparent text-sm font-normal text-slate-700 outline-none"
                                    />
                                </label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-9"
                                    onClick={actions.goToToday}
                                >
                                    Today
                                </Button>
                            </div>
                        ) : (
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="inline-flex h-9 flex-wrap items-center divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/40">
                                    <label className="inline-flex h-full items-center gap-2 px-3 text-xs font-medium text-slate-500">
                                        <span>From</span>
                                        <input
                                            type="date"
                                            aria-label="Week start date"
                                            value={
                                                state.weekly?.weekStartDate ??
                                                filters.weekStart
                                            }
                                            onChange={(e) =>
                                                actions.setWeekStart(
                                                    e.target.value,
                                                )
                                            }
                                            className="bg-transparent text-sm font-normal text-slate-700 outline-none"
                                        />
                                    </label>
                                    <label className="inline-flex h-full items-center gap-2 px-3 text-xs font-medium text-slate-500">
                                        <span>To</span>
                                        <input
                                            type="date"
                                            aria-label="Week end date"
                                            value={
                                                state.weekly?.weekEndDate ?? ""
                                            }
                                            onChange={(e) =>
                                                actions.setWeekEnd(
                                                    e.target.value,
                                                )
                                            }
                                            className="bg-transparent text-sm font-normal text-slate-700 outline-none"
                                        />
                                    </label>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-9"
                                    onClick={actions.goToToday}
                                >
                                    This week
                                </Button>
                            </div>
                        )}
                    </div>

                    <Select
                        size="sm"
                        aria-label="Filter by project"
                        value={filters.projectId}
                        onChange={(e) => actions.setProjectId(e.target.value)}
                        options={projectOptions}
                        containerClassName="w-full sm:w-56"
                    />
                </div>
            </FilterBar>

            {state.loading ? (
                <LoadingState label="Loading timesheet..." />
            ) : viewMode === "daily" && state.daily ? (
                <>
                    <StatusHoursGrid
                        totalHours={state.daily.totalHours}
                        hoursByStatus={state.daily.hoursByStatus}
                    />

                    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
                        <div className="border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-slate-900">
                                Entries for {formatDate(state.daily.date)}
                            </h2>
                        </div>
                        {state.daily.entries.length === 0 ? (
                            <div className="p-5">
                                <EmptyState
                                    icon={<CalendarDays size={28} />}
                                    title="No entries for this day"
                                    description="Log time on the Time Entries tab to see it here."
                                />
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {state.daily.entries.map((entry) => (
                                    <div
                                        key={entry.id}
                                        className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <Link
                                                href={`/time-tracking/${entry.id}`}
                                                className="font-medium text-slate-900 hover:text-indigo-600"
                                            >
                                                {entry.task.title}
                                            </Link>
                                            <p className="text-xs text-slate-500">
                                                {entry.task.project.name}
                                                {entry.notes
                                                    ? ` · ${entry.notes}`
                                                    : ""}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <StatusBadge
                                                label={formatTimesheetLabel(
                                                    entry.status,
                                                )}
                                                styleClass={getTimesheetStatusStyle(
                                                    entry.status,
                                                )}
                                                size="sm"
                                            />
                                            <span className="text-sm font-semibold text-slate-900">
                                                {entry.hours}h
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            ) : state.weekly ? (
                <>
                    <StatusHoursGrid
                        totalHours={state.weekly.totalHours}
                        hoursByStatus={state.weekly.hoursByStatus}
                    />

                    <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-slate-900">
                                Weekly Task Matrix
                            </h2>
                            <StatusBadge
                                label={formatTimesheetLabel(
                                    state.weekly.overallStatus,
                                )}
                                styleClass={getTimesheetStatusStyle(
                                    state.weekly.overallStatus,
                                )}
                                size="sm"
                            />
                        </div>

                        {state.weekly.taskMatrix.length === 0 ? (
                            <div className="p-5">
                                <EmptyState
                                    icon={<CalendarDays size={28} />}
                                    title="No hours logged this week"
                                    description="Select another week or log new time entries."
                                />
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-600">
                                    <tr>
                                        <th className="px-4 py-3">
                                            Task / Project
                                        </th>
                                        {state.weekly.dailyBreakdown.map(
                                            (day) => (
                                                <th
                                                    key={day.date}
                                                    className="px-3 py-3 text-right"
                                                >
                                                    <div>
                                                        {day.dayOfWeek.slice(
                                                            0,
                                                            3,
                                                        )}
                                                    </div>
                                                    <div className="font-normal text-slate-400">
                                                        {day.date.slice(5)}
                                                    </div>
                                                </th>
                                            ),
                                        )}
                                        <th className="px-4 py-3 text-right">
                                            Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {state.weekly.taskMatrix.map((row) => (
                                        <tr
                                            key={row.taskId}
                                            className="hover:bg-slate-50/70"
                                        >
                                            <td className="px-4 py-3">
                                                <Link
                                                    href={`/tasks/${row.taskId}`}
                                                    className="font-medium text-slate-900 hover:text-indigo-600"
                                                >
                                                    {row.taskTitle}
                                                </Link>
                                                <p className="text-xs text-slate-500">
                                                    {row.projectName}
                                                </p>
                                            </td>
                                            {state.weekly!.dailyBreakdown.map(
                                                (day) => (
                                                    <td
                                                        key={day.date}
                                                        className={`px-3 py-3 text-right ${
                                                            row.dailyHours[
                                                                day.date
                                                            ]
                                                                ? "font-medium text-slate-800"
                                                                : "text-slate-300"
                                                        }`}
                                                    >
                                                        {row.dailyHours[
                                                            day.date
                                                        ]
                                                            ? `${row.dailyHours[day.date]}h`
                                                            : "—"}
                                                    </td>
                                                ),
                                            )}
                                            <td className="px-4 py-3 text-right font-semibold text-slate-900">
                                                {row.totalHours}h
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="border-t border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-700">
                                    <tr>
                                        <td className="px-4 py-3">
                                            Daily Totals
                                        </td>
                                        {state.weekly.dailyBreakdown.map(
                                            (day) => (
                                                <td
                                                    key={day.date}
                                                    className="px-3 py-3 text-right"
                                                >
                                                    {day.hours > 0
                                                        ? `${day.hours}h`
                                                        : "—"}
                                                </td>
                                            ),
                                        )}
                                        <td className="px-4 py-3 text-right text-sm font-bold text-indigo-700">
                                            {state.weekly.totalHours}h
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        )}
                    </section>
                </>
            ) : null}
        </div>
    );
}
