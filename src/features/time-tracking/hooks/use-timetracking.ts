"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import {
    INITIAL_TIME_ENTRY_FORM,
    TIME_ENTRY_PAGE_LIMIT,
    TIMESHEET_STATUS_OPTIONS,
    buildCreateTimeEntryPayload,
    buildUpdateTimeEntryPayload,
    timeEntryToFormState,
    validateTimeEntryForm,
} from "@/constants/time-tracking";
import { projectService } from "@/services/project/project.service";
import { taskService } from "@/services/task/task.service";
import { timeTrackingService } from "@/services/time-tracking/time-tracking-service";
import { userService } from "@/services/user/user.service";
import { useAuthStore } from "@/store/auth.store";
import { useProjectStore } from "@/store/project.store";
import { useTimeTrackingStore } from "@/store/time-tracking.store";
import type { OrganizationMemberUser } from "@/types/organization";
import type { Task } from "@/types/task";
import type {
    DailyTimesheetResponse,
    ProjectSummaryResponse,
    TimeEntry,
    TimeEntryAuditEntry,
    TimeEntryFormState,
    TimeEntryQueryParams,
    TimesheetStatus,
    UserSummaryResponse,
    WeeklyTimesheetResponse,
} from "@/types/time-entry";
import { getApiErrorMessage } from "@/utils/api-error";
import {
    getTodayDateString,
    getWeekStartString,
    shiftDateString,
} from "@/utils/date";
import { pluralize } from "@/utils/string";

const STATUS_FILTER_OPTIONS = [
    { value: "ALL", label: "All statuses" },
    ...TIMESHEET_STATUS_OPTIONS,
];

function useProjectsLoader() {
    const { projects, setProjects } = useProjectStore();
    const [loading, setLoading] = useState(projects.length === 0);

    useEffect(() => {
        if (projects.length > 0) return;
        let active = true;
        projectService
            .getProjects({ includeArchived: false })
            .then((data) => {
                if (active) setProjects(data);
            })
            .catch(() => {})
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [projects.length, setProjects]);

    return { projects, projectsLoading: loading };
}

export function useTimeTracking() {
    const user = useAuthStore((state) => state.user);
    const { entries, setEntries, meta, setMeta } = useTimeTrackingStore();
    const { projects, projectsLoading } = useProjectsLoader();

    const [dataState, setDataState] = useState({
        tasks: [] as Task[],
        tasksLoading: false,
        loading: true,
        error: "",
        tick: 0,
    });
    const [queryState, setQueryState] = useState({
        projectFilter: "ALL",
        statusFilter: "ALL",
        startDate: "",
        endDate: "",
        page: 1,
    });
    const [actionState, setActionState] = useState({
        busyId: null as string | null,
        submittingBulk: false,
        confirmDelete: null as TimeEntry | null,
    });
    const [modalState, setModalState] = useState({
        isOpen: false,
        editingEntry: null as TimeEntry | null,
        form: INITIAL_TIME_ENTRY_FORM,
        error: "",
        saving: false,
    });

    const tasksCacheRef = useRef<Record<string, Task[]>>({});

    const appliedFilters = useMemo<TimeEntryQueryParams>(
        () => ({
            page: queryState.page,
            limit: TIME_ENTRY_PAGE_LIMIT,
            ...(queryState.projectFilter !== "ALL"
                ? { projectId: queryState.projectFilter }
                : {}),
            ...(queryState.statusFilter !== "ALL"
                ? { status: queryState.statusFilter as TimesheetStatus }
                : {}),
            ...(queryState.startDate ? { startDate: queryState.startDate } : {}),
            ...(queryState.endDate ? { endDate: queryState.endDate } : {}),
        }),
        [queryState],
    );

    useEffect(() => {
        let active = true;
        timeTrackingService
            .getTimeEntries(appliedFilters)
            .then((res) => {
                if (!active) return;
                setEntries(res.data);
                setMeta(res.meta);
                setDataState((s) => ({ ...s, loading: false, error: "" }));
            })
            .catch((err) => {
                if (!active) return;
                setDataState((s) => ({
                    ...s,
                    loading: false,
                    error: getApiErrorMessage(err, "Failed to load time entries."),
                }));
            });
        return () => {
            active = false;
        };
    }, [appliedFilters, dataState.tick, setEntries, setMeta]);

    useEffect(() => {
        const projectId = modalState.form.projectId;
        if (!modalState.isOpen || !projectId) return;

        const cached = tasksCacheRef.current[projectId];
        if (cached) {
            Promise.resolve().then(() =>
                setDataState((s) => ({ ...s, tasks: cached, tasksLoading: false })),
            );
            return;
        }

        let active = true;
        Promise.resolve().then(() => {
            if (active) setDataState((s) => ({ ...s, tasksLoading: true }));
        });

        taskService
            .getTasks({ projectId, limit: 100 })
            .then((res) => {
                if (!active) return;
                tasksCacheRef.current[projectId] = res.data;
                setDataState((s) => ({
                    ...s,
                    tasks: res.data,
                    tasksLoading: false,
                }));
            })
            .catch(() => {
                if (active) {
                    setDataState((s) => ({
                        ...s,
                        tasks: [],
                        tasksLoading: false,
                    }));
                }
            });

        return () => {
            active = false;
        };
    }, [modalState.isOpen, modalState.form.projectId]);

    const refresh = () =>
        setDataState((s) => ({ ...s, loading: true, tick: s.tick + 1 }));

    const openCreateModal = () =>
        setModalState({
            isOpen: true,
            editingEntry: null,
            form: {
                ...INITIAL_TIME_ENTRY_FORM,
                projectId: projects[0]?.id ?? "",
            },
            error: "",
            saving: false,
        });

    const openEditModal = (entry: TimeEntry) =>
        setModalState({
            isOpen: true,
            editingEntry: entry,
            form: timeEntryToFormState(entry),
            error: "",
            saving: false,
        });

    const closeModal = () => {
        if (!modalState.saving) {
            setModalState({
                isOpen: false,
                editingEntry: null,
                form: INITIAL_TIME_ENTRY_FORM,
                error: "",
                saving: false,
            });
        }
    };

    const updateForm = <K extends keyof TimeEntryFormState>(
        field: K,
        value: TimeEntryFormState[K],
    ) => {
        setModalState((s) => ({
            ...s,
            form:
                field === "projectId" && s.form.projectId !== value
                    ? { ...s.form, projectId: String(value), taskId: "" }
                    : { ...s.form, [field]: value },
        }));
    };

    async function handleSubmitEntry(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const { editingEntry, form } = modalState;
        const validationError = validateTimeEntryForm(form);
        if (validationError) {
            setModalState((s) => ({ ...s, error: validationError }));
            return;
        }

        setModalState((s) => ({ ...s, saving: true, error: "" }));
        try {
            if (editingEntry) {
                const updated = await timeTrackingService.updateTimeEntry(
                    editingEntry.id,
                    buildUpdateTimeEntryPayload(form),
                );
                setEntries((prev) =>
                    prev.map((item) =>
                        item.id === updated.id ? updated : item,
                    ),
                );
                toast.success("Time entry updated.");
            } else {
                await timeTrackingService.createTimeEntry(
                    buildCreateTimeEntryPayload(form),
                );
                toast.success("Time entry logged.");
                refresh();
            }
            setModalState({
                isOpen: false,
                editingEntry: null,
                form: INITIAL_TIME_ENTRY_FORM,
                error: "",
                saving: false,
            });
        } catch (err) {
            setModalState((s) => ({
                ...s,
                saving: false,
                error: getApiErrorMessage(err, "Failed to save time entry."),
            }));
        }
    }

    async function handleConfirmDelete() {
        const target = actionState.confirmDelete;
        if (!target) return;
        setActionState((s) => ({ ...s, busyId: target.id }));
        try {
            const res = await timeTrackingService.deleteTimeEntry(target.id);
            toast.success(res.message || "Time entry deleted.");
            setActionState((s) => ({ ...s, confirmDelete: null, busyId: null }));
            refresh();
        } catch (err) {
            setActionState((s) => ({ ...s, busyId: null }));
            toast.error(getApiErrorMessage(err, "Failed to delete time entry."));
        }
    }

    async function handleSubmitEntryIds(entryIds: string[]) {
        if (entryIds.length === 0) return;
        setActionState((s) => ({ ...s, submittingBulk: true }));
        try {
            const res = await timeTrackingService.submitTimesheet({ entryIds });
            toast.success(res.message || "Submitted for review.");
            refresh();
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to submit entries."));
        } finally {
            setActionState((s) => ({ ...s, submittingBulk: false }));
        }
    }

    async function handleRecallEntryIds(entryIds: string[]) {
        if (entryIds.length === 0) return;
        setActionState((s) => ({ ...s, submittingBulk: true }));
        try {
            const res = await timeTrackingService.recallTimesheet(entryIds);
            toast.success(res.message || "Recalled to draft.");
            refresh();
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to recall entries."));
        } finally {
            setActionState((s) => ({ ...s, submittingBulk: false }));
        }
    }

    const total = meta?.total ?? entries.length;
    const summaryText = `Showing ${entries.length} of ${total} ${pluralize(total, "entry", "entries")}`;
    const draftEntryIds = entries
        .filter((e) => e.userId === user?.id && e.status === "DRAFT")
        .map((e) => e.id);

    return {
        currentUser: user,
        entries,
        meta,
        summaryText,
        draftEntryIds,
        dataState: { ...dataState, projectsLoading },
        queryState,
        actionState,
        modalState,
        options: {
            projects: projects.map((p) => ({ value: p.id, label: p.name })),
            projectFilters: [
                { value: "ALL", label: "All projects" },
                ...projects.map((p) => ({ value: p.id, label: p.name })),
            ],
            tasks: dataState.tasks.map((t) => ({ value: t.id, label: t.title })),
            statuses: STATUS_FILTER_OPTIONS,
        },
        setPage: (page: number) =>
            setQueryState((s) => ({ ...s, page })),
        setFilter: <K extends keyof typeof queryState>(
            field: K,
            value: (typeof queryState)[K],
        ) => {
            setDataState((s) => ({ ...s, loading: true }));
            setQueryState((s) => ({ ...s, [field]: value, page: 1 }));
        },
        setConfirmDelete: (confirmDelete: TimeEntry | null) =>
            setActionState((s) => ({ ...s, confirmDelete })),
        openCreateModal,
        openEditModal,
        closeModal,
        updateForm,
        refresh,
        handleSubmitEntry,
        handleConfirmDelete,
        handleSubmitEntryIds,
        handleRecallEntryIds,
    };
}

export function useTimesheets() {
    const { projects } = useProjectsLoader();
    const today = getTodayDateString();

    const [viewMode, setViewMode] = useState<"daily" | "weekly">("weekly");
    const [filters, setFilters] = useState({
        date: today,
        weekStart: getWeekStartString(today),
        projectId: "ALL",
        tick: 0,
    });
    const [state, setState] = useState({
        daily: null as DailyTimesheetResponse | null,
        weekly: null as WeeklyTimesheetResponse | null,
        loading: true,
        submitting: false,
        error: "",
    });

    useEffect(() => {
        let active = true;
        const projectId =
            filters.projectId !== "ALL" ? filters.projectId : undefined;

        const request =
            viewMode === "daily"
                ? timeTrackingService
                      .getDailyTimesheet({ date: filters.date, projectId })
                      .then((daily) => {
                          if (active) {
                              setState((s) => ({
                                  ...s,
                                  daily,
                                  loading: false,
                                  error: "",
                              }));
                          }
                      })
                : timeTrackingService
                      .getWeeklyTimesheet({
                          startDate: filters.weekStart,
                          projectId,
                      })
                      .then((weekly) => {
                          if (active) {
                              setState((s) => ({
                                  ...s,
                                  weekly,
                                  loading: false,
                                  error: "",
                              }));
                          }
                      });

        request.catch((err) => {
            if (active) {
                setState((s) => ({
                    ...s,
                    loading: false,
                    error: getApiErrorMessage(err, "Failed to load timesheet."),
                }));
            }
        });

        return () => {
            active = false;
        };
    }, [viewMode, filters]);

    const refresh = () =>
        setFilters((f) => ({ ...f, tick: f.tick + 1 }));

    const activeEntries =
        viewMode === "daily"
            ? (state.daily?.entries ?? [])
            : (state.weekly?.entries ?? []);
    const draftIds = activeEntries
        .filter((e) => e.status === "DRAFT")
        .map((e) => e.id);
    const submittedIds = activeEntries
        .filter((e) => e.status === "SUBMITTED")
        .map((e) => e.id);

    async function handleSubmitTimesheet() {
        if (draftIds.length === 0) return;
        setState((s) => ({ ...s, submitting: true }));
        try {
            const res = await timeTrackingService.submitTimesheet({
                entryIds: draftIds,
            });
            toast.success(res.message || "Timesheet submitted.");
            refresh();
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to submit timesheet."));
        } finally {
            setState((s) => ({ ...s, submitting: false }));
        }
    }

    async function handleRecallTimesheet() {
        if (submittedIds.length === 0) return;
        setState((s) => ({ ...s, submitting: true }));
        try {
            const res = await timeTrackingService.recallTimesheet(submittedIds);
            toast.success(res.message || "Timesheet recalled to draft.");
            refresh();
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to recall timesheet."));
        } finally {
            setState((s) => ({ ...s, submitting: false }));
        }
    }

    return {
        viewMode,
        filters,
        state,
        draftIds,
        submittedIds,
        projectOptions: [
            { value: "ALL", label: "All projects" },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
        ],
        setViewMode: (next: "daily" | "weekly") => {
            setState((s) => ({ ...s, loading: true }));
            setViewMode(next);
        },
        setDate: (date: string) => {
            setState((s) => ({ ...s, loading: true }));
            setFilters((f) => ({ ...f, date }));
        },
        setWeekStart: (weekStart: string) => {
            if (!weekStart) return;
            setState((s) => ({ ...s, loading: true }));
            setFilters((f) => ({ ...f, weekStart }));
        },
        setWeekEnd: (weekEnd: string) => {
            if (!weekEnd) return;
            setState((s) => ({ ...s, loading: true }));
            setFilters((f) => ({
                ...f,
                weekStart: shiftDateString(weekEnd, -6),
            }));
        },
        goToToday: () => {
            const currentToday = getTodayDateString();
            setState((s) => ({ ...s, loading: true }));
            setFilters((f) => ({
                ...f,
                date: currentToday,
                weekStart: getWeekStartString(currentToday),
            }));
        },
        setProjectId: (projectId: string) => {
            setState((s) => ({ ...s, loading: true }));
            setFilters((f) => ({ ...f, projectId }));
        },
        handleSubmitTimesheet,
        handleRecallTimesheet,
    };
}

export function usePendingApprovals() {
    const { pendingApprovals, setPendingApprovals, pendingMeta, setPendingMeta } =
        useTimeTrackingStore();
    const { projects } = useProjectsLoader();

    const [state, setState] = useState({
        loading: true,
        error: "",
        projectFilter: "ALL",
        page: 1,
        tick: 0,
        selectedIds: [] as string[],
        processing: false,
    });
    const [reviewModal, setReviewModal] = useState<{
        mode: "approve" | "reject" | null;
        entryIds: string[];
        note: string;
        error: string;
    }>({ mode: null, entryIds: [], note: "", error: "" });

    useEffect(() => {
        let active = true;
        timeTrackingService
            .getPendingApprovals({
                page: state.page,
                limit: TIME_ENTRY_PAGE_LIMIT,
                ...(state.projectFilter !== "ALL"
                    ? { projectId: state.projectFilter }
                    : {}),
            })
            .then((res) => {
                if (!active) return;
                setPendingApprovals(res.data);
                setPendingMeta(res.meta);
                setState((s) => ({
                    ...s,
                    loading: false,
                    error: "",
                    selectedIds: [],
                }));
            })
            .catch((err) => {
                if (!active) return;
                setState((s) => ({
                    ...s,
                    loading: false,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load pending approvals.",
                    ),
                }));
            });
        return () => {
            active = false;
        };
    }, [
        state.page,
        state.projectFilter,
        state.tick,
        setPendingApprovals,
        setPendingMeta,
    ]);

    const toggleSelect = (id: string) =>
        setState((s) => ({
            ...s,
            selectedIds: s.selectedIds.includes(id)
                ? s.selectedIds.filter((x) => x !== id)
                : [...s.selectedIds, id],
        }));

    const toggleSelectAll = () =>
        setState((s) => ({
            ...s,
            selectedIds:
                s.selectedIds.length === pendingApprovals.length
                    ? []
                    : pendingApprovals.map((e) => e.id),
        }));

    async function handleConfirmReview(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!reviewModal.mode || reviewModal.entryIds.length === 0) return;

        const trimmed = reviewModal.note.trim();
        if (reviewModal.mode === "reject" && trimmed.length < 3) {
            setReviewModal((m) => ({
                ...m,
                error: "Rejection reason must be at least 3 characters.",
            }));
            return;
        }

        setState((s) => ({ ...s, processing: true }));
        setReviewModal((m) => ({ ...m, error: "" }));

        try {
            if (reviewModal.mode === "approve") {
                const res = await timeTrackingService.approveEntries({
                    entryIds: reviewModal.entryIds,
                    ...(trimmed ? { comment: trimmed } : {}),
                });
                toast.success(res.message || "Time entries approved.");
            } else {
                const res = await timeTrackingService.rejectEntries({
                    entryIds: reviewModal.entryIds,
                    rejectionReason: trimmed,
                });
                toast.success(res.message || "Time entries rejected.");
            }
            setReviewModal({ mode: null, entryIds: [], note: "", error: "" });
            setState((s) => ({
                ...s,
                loading: true,
                processing: false,
                tick: s.tick + 1,
            }));
        } catch (err) {
            setState((s) => ({ ...s, processing: false }));
            setReviewModal((m) => ({
                ...m,
                error: getApiErrorMessage(err, "Action failed."),
            }));
        }
    }

    return {
        pendingApprovals,
        pendingMeta,
        state,
        reviewModal,
        projectOptions: [
            { value: "ALL", label: "All projects" },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
        ],
        setProjectFilter: (projectFilter: string) =>
            setState((s) => ({ ...s, loading: true, projectFilter, page: 1 })),
        setPage: (page: number) =>
            setState((s) => ({ ...s, loading: true, page })),
        toggleSelect,
        toggleSelectAll,
        openReviewModal: (mode: "approve" | "reject", entryIds: string[]) =>
            setReviewModal({ mode, entryIds, note: "", error: "" }),
        closeReviewModal: () => {
            if (!state.processing) {
                setReviewModal({ mode: null, entryIds: [], note: "", error: "" });
            }
        },
        setReviewNote: (note: string) =>
            setReviewModal((m) => ({ ...m, note, error: "" })),
        handleConfirmReview,
    };
}

export function useTimeSummary() {
    const currentUser = useAuthStore((state) => state.user);
    const { projects } = useProjectsLoader();
    const [users, setUsers] = useState<OrganizationMemberUser[]>([]);

    const [tab, setTab] = useState<"user" | "project">("user");
    const [filters, setFilters] = useState({
        projectId: "",
        userId: "",
        status: "ALL",
        startDate: "",
        endDate: "",
    });
    const [state, setState] = useState({
        userSummary: null as UserSummaryResponse | null,
        projectSummary: null as ProjectSummaryResponse | null,
        loading: true,
        error: "",
    });

    useEffect(() => {
        userService
            .getUsers()
            .then(setUsers)
            .catch(() => {});
    }, []);

    const effectiveProjectId = filters.projectId || projects[0]?.id || "";

    useEffect(() => {
        let active = true;
        const commonParams = {
            ...(filters.startDate ? { startDate: filters.startDate } : {}),
            ...(filters.endDate ? { endDate: filters.endDate } : {}),
            ...(filters.status !== "ALL"
                ? { status: filters.status as TimesheetStatus }
                : {}),
        };

        if (tab === "user") {
            const req = filters.userId
                ? timeTrackingService.getUserSummaryById(filters.userId, {
                      ...commonParams,
                      ...(filters.projectId
                          ? { projectId: filters.projectId }
                          : {}),
                  })
                : timeTrackingService.getUserSummary({
                      ...commonParams,
                      ...(filters.projectId
                          ? { projectId: filters.projectId }
                          : {}),
                  });

            req.then((userSummary) => {
                if (active) {
                    setState((s) => ({
                        ...s,
                        userSummary,
                        loading: false,
                        error: "",
                    }));
                }
            }).catch((err) => {
                if (active) {
                    setState((s) => ({
                        ...s,
                        loading: false,
                        error: getApiErrorMessage(
                            err,
                            "Failed to load user summary.",
                        ),
                    }));
                }
            });
        } else if (effectiveProjectId) {
            timeTrackingService
                .getProjectSummary(effectiveProjectId, commonParams)
                .then((projectSummary) => {
                    if (active) {
                        setState((s) => ({
                            ...s,
                            projectSummary,
                            loading: false,
                            error: "",
                        }));
                    }
                })
                .catch((err) => {
                    if (active) {
                        setState((s) => ({
                            ...s,
                            loading: false,
                            error: getApiErrorMessage(
                                err,
                                "Failed to load project summary.",
                            ),
                        }));
                    }
                });
        } else {
            Promise.resolve().then(() => {
                if (active) setState((s) => ({ ...s, loading: false }));
            });
        }

        return () => {
            active = false;
        };
    }, [tab, filters, effectiveProjectId]);

    return {
        currentUser,
        tab,
        filters: { ...filters, effectiveProjectId },
        state,
        options: {
            projects: projects.map((p) => ({ value: p.id, label: p.name })),
            users: [
                { value: "", label: "My summary" },
                ...users.map((u) => ({ value: u.id, label: u.name })),
            ],
            statuses: STATUS_FILTER_OPTIONS,
        },
        setTab: (next: "user" | "project") => {
            setState((s) => ({ ...s, loading: true, error: "" }));
            setTab(next);
        },
        setFilter: <K extends keyof typeof filters>(
            field: K,
            value: (typeof filters)[K],
        ) => {
            setState((s) => ({ ...s, loading: true }));
            setFilters((f) => ({ ...f, [field]: value }));
        },
    };
}

export function useTimeEntryDetails(entryId?: string) {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const { selectedEntry: entry, setSelectedEntry: setEntry } =
        useTimeTrackingStore();

    const [detailsState, setDetailsState] = useState({
        auditTrail: [] as TimeEntryAuditEntry[],
        loading: Boolean(entryId),
        error: "",
        auditError: "",
        tick: 0,
    });
    const [actionState, setActionState] = useState({
        mutating: false,
        deleting: false,
        isDeleteConfirmOpen: false,
    });

    useEffect(() => {
        if (!entryId) return;
        let active = true;

        Promise.allSettled([
            timeTrackingService.getTimeEntry(entryId),
            timeTrackingService.getAuditTrail(entryId),
        ]).then(([entryRes, auditRes]) => {
            if (!active) return;
            if (entryRes.status === "fulfilled") {
                setEntry(entryRes.value);
                setDetailsState((s) => ({ ...s, loading: false, error: "" }));
            } else {
                setEntry(null);
                setDetailsState((s) => ({
                    ...s,
                    loading: false,
                    error: getApiErrorMessage(
                        entryRes.reason,
                        "Failed to load time entry.",
                    ),
                }));
            }

            if (auditRes.status === "fulfilled") {
                setDetailsState((s) => ({
                    ...s,
                    auditTrail: auditRes.value.history,
                    auditError: "",
                }));
            } else {
                setDetailsState((s) => ({
                    ...s,
                    auditError: getApiErrorMessage(
                        auditRes.reason,
                        "Failed to load audit trail.",
                    ),
                }));
            }
        });

        return () => {
            active = false;
            setEntry(null);
        };
    }, [entryId, detailsState.tick, setEntry]);

    const canModify = Boolean(
        entry &&
            user?.id === entry.userId &&
            (entry.status === "DRAFT" || entry.status === "REJECTED"),
    );

    const refresh = useCallback(
        () => setDetailsState((s) => ({ ...s, tick: s.tick + 1 })),
        [],
    );

    async function handleSubmit() {
        if (!entry) return;
        setActionState((s) => ({ ...s, mutating: true }));
        try {
            await timeTrackingService.submitTimesheet({ entryIds: [entry.id] });
            toast.success("Time entry submitted.");
            refresh();
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to submit entry."));
        } finally {
            setActionState((s) => ({ ...s, mutating: false }));
        }
    }

    async function handleRecall() {
        if (!entry) return;
        setActionState((s) => ({ ...s, mutating: true }));
        try {
            await timeTrackingService.recallTimesheet([entry.id]);
            toast.success("Time entry recalled to draft.");
            refresh();
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to recall entry."));
        } finally {
            setActionState((s) => ({ ...s, mutating: false }));
        }
    }

    async function handleDelete() {
        if (!entry) return;
        setActionState((s) => ({ ...s, deleting: true }));
        try {
            await timeTrackingService.deleteTimeEntry(entry.id);
            toast.success("Time entry deleted.");
            router.replace("/time-tracking");
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to delete entry."));
            setActionState((s) => ({
                ...s,
                deleting: false,
                isDeleteConfirmOpen: false,
            }));
        }
    }

    return {
        currentUser: user,
        entry,
        canModify,
        detailsState,
        actionState,
        setIsDeleteConfirmOpen: (isDeleteConfirmOpen: boolean) =>
            setActionState((s) => ({ ...s, isDeleteConfirmOpen })),
        handleSubmit,
        handleRecall,
        handleDelete,
    };
}
