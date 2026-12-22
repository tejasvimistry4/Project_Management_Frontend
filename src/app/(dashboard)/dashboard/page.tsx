"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    BarChart3,
    BriefcaseBusiness,
    Bug,
    CalendarDays,
    CheckSquare,
    Clock3,
    Flag,
    FolderKanban,
    Users,
} from "lucide-react";

import Alert from "@/components/ui/alert";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    formatIssueLabel,
    getIssueSeverityStyle,
    getIssueStatusStyle,
} from "@/constants/issue";
import {
    PROJECT_STATUS_LABELS,
    PROJECT_STATUS_STYLES,
} from "@/constants/project";
import {
    formatTaskLabel,
    getTaskPriorityStyle,
    getTaskStatusStyle,
} from "@/constants/task";
import { issueService } from "@/services/issue/issue.service";
import { milestoneService } from "@/services/milestone/milestone-service";
import { projectService } from "@/services/project/project.service";
import { taskService } from "@/services/task/task.service";
import { useAuthStore } from "@/store/auth.store";
import type { Issue } from "@/types/issue";
import type { Project } from "@/types/project";
import type { Task } from "@/types/task";
import { formatDate } from "@/utils/date";

const shortcuts = [
    {
        title: "Projects",
        description: "View and manage active projects and team members.",
        href: "/projects",
        icon: BriefcaseBusiness,
    },
    {
        title: "Tasks",
        description: "Organize, assign, and track task progress.",
        href: "/tasks",
        icon: CheckSquare,
    },
    {
        title: "Milestones",
        description: "Monitor delivery targets and linked tasks.",
        href: "/milestones",
        icon: Flag,
    },
    {
        title: "Issues",
        description: "Triage bugs, blockers, and severity levels.",
        href: "/issues",
        icon: Bug,
    },
    {
        title: "Time Tracking",
        description: "Log hours and review timesheet approvals.",
        href: "/time-tracking",
        icon: Clock3,
    },
    {
        title: "Analytics",
        description: "Inspect project health and team workload.",
        href: "/analytics",
        icon: BarChart3,
    },
];

interface OverviewState {
    loading: boolean;
    error: string;
    projects: Project[];
    tasks: Task[];
    issues: Issue[];
    totals: {
        projects: number;
        tasks: number;
        issues: number;
        milestones: number;
    };
}

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user);
    const [overview, setOverview] = useState<OverviewState>({
        loading: true,
        error: "",
        projects: [],
        tasks: [],
        issues: [],
        totals: {
            projects: 0,
            tasks: 0,
            issues: 0,
            milestones: 0,
        },
    });

    useEffect(() => {
        if (!user) return;
        let active = true;

        Promise.allSettled([
            projectService.getProjects({ includeArchived: false }),
            taskService.getTasks({
                limit: 5,
                sortBy: "updatedAt",
                sortOrder: "desc",
            }),
            issueService.getIssues({
                limit: 5,
                sortBy: "updatedAt",
                sortOrder: "desc",
            }),
            milestoneService.getMilestones({ limit: 5 }),
        ]).then(([projectsRes, tasksRes, issuesRes, milestonesRes]) => {
            if (!active) return;

            const projects =
                projectsRes.status === "fulfilled" ? projectsRes.value : [];
            const tasksData =
                tasksRes.status === "fulfilled" ? tasksRes.value : null;
            const issuesData =
                issuesRes.status === "fulfilled" ? issuesRes.value : null;
            const milestonesData =
                milestonesRes.status === "fulfilled"
                    ? milestonesRes.value
                    : null;

            const allFailed =
                projectsRes.status === "rejected" &&
                tasksRes.status === "rejected" &&
                issuesRes.status === "rejected" &&
                milestonesRes.status === "rejected";

            setOverview({
                loading: false,
                error: allFailed
                    ? "Unable to load workspace overview right now."
                    : "",
                projects: projects.slice(0, 3),
                tasks: tasksData?.data ?? [],
                issues: issuesData?.data ?? [],
                totals: {
                    projects: projects.length,
                    tasks: tasksData?.meta.total ?? 0,
                    issues: issuesData?.meta.total ?? 0,
                    milestones: milestonesData?.meta.total ?? 0,
                },
            });
        });

        return () => {
            active = false;
        };
    }, [user]);

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-700 p-6 text-white shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                            Workspace Overview
                        </p>
                        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                            Welcome back{user?.name ? `, ${user.name}` : ""}!
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base">
                            Track active projects, stay on top of recent tasks and
                            issues, and jump into your team&apos;s workflows.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/projects"
                            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-xs transition hover:bg-indigo-50"
                        >
                            Explore projects
                            <ArrowRight size={16} />
                        </Link>
                        <Link
                            href="/tasks"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                        >
                            View tasks
                        </Link>
                    </div>
                </div>
            </section>

            <Alert message={overview.error} />

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={<BriefcaseBusiness size={20} />}
                    label="Active Projects"
                    value={overview.loading ? "—" : overview.totals.projects}
                />
                <StatCard
                    icon={<CheckSquare size={20} />}
                    label="Total Tasks"
                    value={overview.loading ? "—" : overview.totals.tasks}
                />
                <StatCard
                    icon={<Bug size={20} />}
                    label="Total Issues"
                    value={overview.loading ? "—" : overview.totals.issues}
                />
                <StatCard
                    icon={<Flag size={20} />}
                    label="Milestones"
                    value={overview.loading ? "—" : overview.totals.milestones}
                />
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Recent Tasks
                            </h2>
                            <p className="text-xs text-slate-500">
                                Latest updated tasks across your workspace
                            </p>
                        </div>
                        <Link
                            href="/tasks"
                            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            View all
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {overview.loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-16 animate-pulse rounded-lg bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : overview.tasks.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                            No tasks found yet.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {overview.tasks.map((task) => (
                                <Link
                                    key={task.id}
                                    href={`/tasks/${task.id}`}
                                    className="flex flex-col gap-2 py-3 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:rounded-lg sm:px-2"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-900">
                                            {task.title}
                                        </p>
                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                            <span>{task.project.name}</span>
                                            <span>•</span>
                                            <span className="inline-flex items-center gap-1">
                                                <CalendarDays size={12} />
                                                {formatDate(
                                                    task.dueDate,
                                                    "No due date",
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <StatusBadge
                                            label={formatTaskLabel(task.status)}
                                            styleClass={getTaskStatusStyle(
                                                task.status,
                                            )}
                                        />
                                        <StatusBadge
                                            label={formatTaskLabel(
                                                task.priority,
                                            )}
                                            styleClass={getTaskPriorityStyle(
                                                task.priority,
                                            )}
                                        />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Recent Issues
                            </h2>
                            <p className="text-xs text-slate-500">
                                Latest reported issues needing attention
                            </p>
                        </div>
                        <Link
                            href="/issues"
                            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            View all
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {overview.loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-16 animate-pulse rounded-lg bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : overview.issues.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                            No issues reported yet.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {overview.issues.map((issue) => (
                                <Link
                                    key={issue.id}
                                    href={`/issues/${issue.id}`}
                                    className="flex flex-col gap-2 py-3 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:rounded-lg sm:px-2"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-900">
                                            {issue.title}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {issue.project.name} • Updated{" "}
                                            {formatDate(issue.updatedAt)}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <StatusBadge
                                            label={formatIssueLabel(
                                                issue.status,
                                            )}
                                            styleClass={getIssueStatusStyle(
                                                issue.status,
                                            )}
                                        />
                                        <StatusBadge
                                            label={formatIssueLabel(
                                                issue.severity,
                                            )}
                                            styleClass={getIssueSeverityStyle(
                                                issue.severity,
                                            )}
                                        />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Active Projects
                        </h2>
                        <p className="text-xs text-slate-500">
                            Jump back into your ongoing project spaces
                        </p>
                    </div>
                    <Link
                        href="/projects"
                        className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                    >
                        View all
                        <ArrowRight size={14} />
                    </Link>
                </div>

                {overview.loading ? (
                    <div className="grid gap-4 md:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-32 animate-pulse rounded-xl bg-slate-100"
                            />
                        ))}
                    </div>
                ) : overview.projects.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                        No active projects yet.
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-3">
                        {overview.projects.map((project) => (
                            <Link
                                key={project.id}
                                href={`/projects/${project.id}`}
                                className="group flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                            <FolderKanban size={18} />
                                        </span>
                                        <StatusBadge
                                            label={
                                                PROJECT_STATUS_LABELS[
                                                    project.status
                                                ]
                                            }
                                            styleClass={
                                                PROJECT_STATUS_STYLES[
                                                    project.status
                                                ]
                                            }
                                        />
                                    </div>
                                    <h3 className="mt-3 truncate font-semibold text-slate-900 group-hover:text-indigo-600">
                                        {project.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {project.organization.name}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1">
                                        <Users size={13} />
                                        {project._count.members}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <CheckSquare size={13} />
                                        {project._count.tasks} tasks
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Bug size={13} />
                                        {project._count.issues} issues
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-900">
                        Quick access
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Jump directly to any area of your workspace.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {shortcuts.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                        <Icon size={22} />
                                    </span>

                                    <ArrowRight
                                        size={19}
                                        className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                                    />
                                </div>

                                <h3 className="mt-4 font-semibold text-slate-900">
                                    {item.title}
                                </h3>

                                <p className="mt-1.5 text-sm leading-6 text-slate-500">
                                    {item.description}
                                </p>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
