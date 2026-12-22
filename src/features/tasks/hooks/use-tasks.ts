"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
} from "react";
import { toast } from "react-toastify";

import {
    INITIAL_TASK_FORM,
    TASK_STATUS_OPTIONS,
    buildUpdateTaskPayload,
    taskToFormState,
    validateTaskForm,
} from "@/constants/task";
import { useDebounce } from "@/hooks/use-debounce";
import {
    canCreateTask,
    canDeleteTask,
    canEditTask,
    canUpdateTaskStatus,
    getEffectiveProjectRole,
    type EffectiveProjectRole,
} from "@/lib/permissions";
import { getProjectAssigneeOptions } from "@/lib/project-members";
import { projectService } from "@/services/project/project.service";
import { taskService } from "@/services/task/task.service";
import { useAuthStore } from "@/store/auth.store";
import { useProjectStore } from "@/store/project.store";
import { useTaskStore } from "@/store/task.store";
import type { ProjectMember } from "@/types/project-member";
import type {
    Task,
    TaskFilters,
    TaskFormState,
    TaskStatus,
} from "@/types/task";
import { getApiErrorMessage } from "@/utils/api-error";
import { toggleBusyId } from "@/utils/async";
import { toIsoDate } from "@/utils/date";
import { pluralize } from "@/utils/string";

const TASKS_PAGE_LIMIT = 20;

const STATUS_FILTER_OPTIONS = [
    { value: "ALL", label: "All statuses" },
    ...TASK_STATUS_OPTIONS,
];

export function useTasks() {
    const user = useAuthStore((state) => state.user);
    const { tasks, setTasks, meta, setMeta } = useTaskStore();
    const { projects, setProjects } = useProjectStore();

    const [dataState, setDataState] = useState({
        members: [] as ProjectMember[],
        loading: true,
        projectsLoading: projects.length === 0,
        membersLoading: false,
        error: "",
    });
    const [actionState, setActionState] = useState({
        busyTaskIds: {} as Record<string, boolean>,
        confirmDeleteTask: null as Task | null,
    });
    const [queryState, setQueryState] = useState({
        search: "",
        statusFilter: "ALL",
        page: 1,
    });
    const [modalState, setModalState] = useState({
        isOpen: false,
        editingTask: null as Task | null,
        form: INITIAL_TASK_FORM,
        error: "",
        saving: false,
    });

    const openTaskModal = useCallback(
        (nextForm: TaskFormState = INITIAL_TASK_FORM, item: Task | null = null) => {
            setModalState({
                isOpen: true,
                editingTask: item,
                form: nextForm,
                error: "",
                saving: false,
            });
        },
        [],
    );

    const resetAndCloseTaskModal = useCallback(() => {
        setModalState({
            isOpen: false,
            editingTask: null,
            form: INITIAL_TASK_FORM,
            error: "",
            saving: false,
        });
    }, []);

    const closeTaskModal = useCallback(() => {
        if (!modalState.saving) resetAndCloseTaskModal();
    }, [modalState.saving, resetAndCloseTaskModal]);
    const debouncedSearch = useDebounce(queryState.search, 300);
    const requestSeqRef = useRef(0);
    const membersCacheRef = useRef<Record<string, ProjectMember[]>>({});

    const appliedFilters = useMemo<TaskFilters>(
        () => ({
            page: queryState.page,
            limit: TASKS_PAGE_LIMIT,
            ...(debouncedSearch.trim()
                ? { search: debouncedSearch.trim() }
                : {}),
            ...(queryState.statusFilter !== "ALL"
                ? { status: queryState.statusFilter as TaskStatus }
                : {}),
        }),
        [queryState.page, debouncedSearch, queryState.statusFilter],
    );

    const fetchTasks = useCallback(
        async (filters: TaskFilters) => {
            const requestId = ++requestSeqRef.current;
            setDataState((prev) => ({ ...prev, loading: true }));
            try {
                const result = await taskService.getTasks(filters);
                if (requestId !== requestSeqRef.current) return;
                setTasks(result.data);
                setMeta(result.meta);
                setDataState((prev) => ({ ...prev, error: "" }));
            } catch (err) {
                if (requestId !== requestSeqRef.current) return;
                setDataState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(err, "Failed to load tasks."),
                }));
            } finally {
                if (requestId === requestSeqRef.current) {
                    setDataState((prev) => ({ ...prev, loading: false }));
                }
            }
        },
        [setMeta, setTasks],
    );

    const refreshTasks = useCallback(() => {
        setDataState((prev) => ({ ...prev, error: "" }));
        void fetchTasks(appliedFilters);
    }, [appliedFilters, fetchTasks]);

    useEffect(() => {
        void Promise.resolve().then(() => fetchTasks(appliedFilters));
    }, [appliedFilters, fetchTasks]);

    useEffect(() => {
        if (useProjectStore.getState().projects.length > 0) {
            setDataState((prev) =>
                prev.projectsLoading
                    ? { ...prev, projectsLoading: false }
                    : prev,
            );
            return;
        }

        let cancelled = false;
        projectService
            .getProjects()
            .then((data) => {
                if (!cancelled) setProjects(data);
            })
            .catch((err) => {
                if (!cancelled) {
                    toast.error(
                        getApiErrorMessage(err, "Failed to load projects."),
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setDataState((prev) => ({
                        ...prev,
                        projectsLoading: false,
                    }));
                }
            });

        return () => {
            cancelled = true;
        };
    }, [setProjects]);

    useEffect(() => {
        const projectId = modalState.form.projectId;
        if (!modalState.isOpen || !projectId) return;

        const cached = membersCacheRef.current[projectId];
        if (cached) {
            setDataState((prev) => ({
                ...prev,
                members: cached,
                membersLoading: false,
            }));
            return;
        }

        let cancelled = false;

        const loadMembers = async () => {
            setDataState((prev) => ({
                ...prev,
                membersLoading: true,
                members: [],
            }));
            try {
                const data = await projectService.getProjectMembers(projectId);
                membersCacheRef.current[projectId] = data;
                if (!cancelled) {
                    setDataState((prev) => ({ ...prev, members: data }));
                }
            } catch (err) {
                if (!cancelled) {
                    setDataState((prev) => ({ ...prev, members: [] }));
                    setModalState((prev) => ({
                        ...prev,
                        error: getApiErrorMessage(
                            err,
                            "Failed to load project members.",
                        ),
                    }));
                }
            } finally {
                if (!cancelled) {
                    setDataState((prev) => ({
                        ...prev,
                        membersLoading: false,
                    }));
                }
            }
        };

        void loadMembers();

        return () => {
            cancelled = true;
        };
    }, [modalState.isOpen, modalState.form.projectId]);

    const setPage = useCallback((page: number) => {
        setQueryState((prev) => ({ ...prev, page }));
    }, []);

    const setFilter = useCallback(
        (field: "search" | "statusFilter", value: string) => {
            setQueryState((prev) => ({ ...prev, [field]: value, page: 1 }));
        },
        [],
    );

    const updateForm = useCallback(
        <K extends keyof TaskFormState>(field: K, value: TaskFormState[K]) => {
            setModalState((prev) => ({
                ...prev,
                form:
                    field === "projectId" && prev.form.projectId !== value
                        ? { ...prev.form, projectId: String(value), assigneeId: "" }
                        : { ...prev.form, [field]: value },
            }));
        },
        [],
    );

    const openCreateModal = useCallback(() => {
        const defaultProjectId = projects[0]?.id ?? "";
        setDataState((prev) => ({
            ...prev,
            members: membersCacheRef.current[defaultProjectId] ?? [],
        }));
        openTaskModal({ ...INITIAL_TASK_FORM, projectId: defaultProjectId });
    }, [openTaskModal, projects]);

    const openEditModal = useCallback(
        (task: Task) => {
            setDataState((prev) => ({
                ...prev,
                members: membersCacheRef.current[task.projectId] ?? [],
            }));
            openTaskModal(taskToFormState(task), task);
        },
        [openTaskModal],
    );

    const handleSubmitTask = useCallback(
        async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const { editingTask, form } = modalState;
            setModalState((prev) => ({ ...prev, error: "" }));

            const validationError = validateTaskForm(form, !editingTask);
            if (validationError) {
                setModalState((prev) => ({ ...prev, error: validationError }));
                return;
            }

            setModalState((prev) => ({ ...prev, saving: true }));
            try {
                if (editingTask) {
                    const updated = await taskService.updateTask(
                        editingTask.id,
                        buildUpdateTaskPayload(form),
                    );
                    setTasks((prev) =>
                        prev.map((item) =>
                            item.id === updated.id ? updated : item,
                        ),
                    );
                    toast.success("Task updated successfully.");
                } else {
                    const created = await taskService.createTask({
                        projectId: form.projectId,
                        title: form.title.trim(),
                        description: form.description.trim() || undefined,
                        status: form.status,
                        priority: form.priority,
                        dueDate: toIsoDate(form.dueDate, "12:00:00.000Z"),
                        assigneeId: form.assigneeId || undefined,
                    });
                    toast.success("Task created successfully.");

                    const matchesStatus =
                        !appliedFilters.status ||
                        created.status === appliedFilters.status;
                    if (!appliedFilters.search && matchesStatus) {
                        if (queryState.page === 1) {
                            setTasks((prev) =>
                                [created, ...prev].slice(0, TASKS_PAGE_LIMIT),
                            );
                        }
                        setMeta((prev) => {
                            if (!prev) return prev;
                            const total = prev.total + 1;
                            return {
                                ...prev,
                                total,
                                totalPages: Math.max(
                                    1,
                                    Math.ceil(total / prev.limit),
                                ),
                            };
                        });
                    } else if (appliedFilters.search) {
                        void fetchTasks(appliedFilters);
                    }
                }
                resetAndCloseTaskModal();
            } catch (err) {
                setModalState((prev) => ({
                    ...prev,
                    saving: false,
                    error: getApiErrorMessage(err, "Failed to save task."),
                }));
            }
        },
        [
            appliedFilters,
            fetchTasks,
            modalState,
            queryState.page,
            resetAndCloseTaskModal,
            setMeta,
            setTasks,
        ],
    );

    const setRowBusy = useCallback((taskId: string, busy: boolean) => {
        setActionState((prev) => ({
            ...prev,
            busyTaskIds: toggleBusyId(prev.busyTaskIds, taskId, busy),
        }));
    }, []);

    const handleStatusChange = useCallback(
        async (task: Task, status: TaskStatus) => {
            if (task.status === status) return;
            setRowBusy(task.id, true);
            try {
                const updated = await taskService.updateTaskStatus(task.id, {
                    status,
                });
                setTasks((prev) =>
                    prev.map((item) =>
                        item.id === updated.id ? updated : item,
                    ),
                );
                toast.success("Task status updated.");
            } catch (err) {
                toast.error(
                    getApiErrorMessage(err, "Failed to update task status."),
                );
            } finally {
                setRowBusy(task.id, false);
            }
        },
        [setRowBusy, setTasks],
    );

    const setConfirmDeleteTask = useCallback((confirmDeleteTask: Task | null) => {
        setActionState((prev) => ({ ...prev, confirmDeleteTask }));
    }, []);

    const handleConfirmDeleteTask = useCallback(async () => {
        if (!actionState.confirmDeleteTask) return;
        const targetId = actionState.confirmDeleteTask.id;
        setRowBusy(targetId, true);
        try {
            const res = await taskService.deleteTask(targetId);
            toast.success(res.message || "Task deleted successfully.");
            setConfirmDeleteTask(null);

            if (tasks.length <= 1 && queryState.page > 1) {
                setPage(queryState.page - 1);
            } else if (meta && queryState.page < meta.totalPages) {
                void fetchTasks(appliedFilters);
            } else {
                setTasks((prev) => prev.filter((item) => item.id !== targetId));
                setMeta((prev) => {
                    if (!prev) return prev;
                    const total = Math.max(0, prev.total - 1);
                    return {
                        ...prev,
                        total,
                        totalPages: Math.max(1, Math.ceil(total / prev.limit)),
                    };
                });
            }
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to delete task."));
        } finally {
            setRowBusy(targetId, false);
        }
    }, [
        actionState.confirmDeleteTask,
        appliedFilters,
        fetchTasks,
        meta,
        queryState.page,
        setConfirmDeleteTask,
        setMeta,
        setPage,
        setRowBusy,
        setTasks,
        tasks.length,
    ]);

    const projectRoleById = useMemo(() => {
        const map = new Map<string, EffectiveProjectRole | null>();
        for (const project of projects) {
            map.set(
                project.id,
                getEffectiveProjectRole(user?.role, project.members, user?.id),
            );
        }
        return map;
    }, [projects, user?.id, user?.role]);

    const creatableProjects = useMemo(
        () =>
            projects.filter((project) =>
                canCreateTask(projectRoleById.get(project.id)),
            ),
        [projectRoleById, projects],
    );

    const canCreateAnyTask = creatableProjects.length > 0;

    const getTaskPermissions = useCallback(
        (task: Task) => {
            const role =
                projectRoleById.get(task.projectId) ??
                getEffectiveProjectRole(user?.role, undefined, user?.id);
            return {
                canEdit: canEditTask(role),
                canUpdateStatus: canUpdateTaskStatus(role),
                canDelete: canDeleteTask(role),
            };
        },
        [projectRoleById, user?.id, user?.role],
    );

    const projectOptions = useMemo(
        () =>
            (modalState.editingTask ? projects : creatableProjects).map(
                (project) => ({
                    value: project.id,
                    label: project.name,
                }),
            ),
        [creatableProjects, modalState.editingTask, projects],
    );

    const assigneeOptions = useMemo(
        () => getProjectAssigneeOptions(dataState.members, true),
        [dataState.members],
    );

    const summaryText = useMemo(() => {
        if (dataState.loading) return "Loading tasks...";
        if (meta) {
            return `Showing ${tasks.length} of ${meta.total} ${pluralize(meta.total, "task")} (Page ${meta.page} of ${meta.totalPages})`;
        }
        return `${tasks.length} ${pluralize(tasks.length, "task")}`;
    }, [dataState.loading, meta, tasks.length]);

    return {
        tasks,
        meta,
        summaryText,
        dataState,
        queryState,
        actionState,
        modalState,
        options: {
            projects: projectOptions,
            assignees: assigneeOptions,
            statuses: STATUS_FILTER_OPTIONS,
        },
        permissions: {
            canCreateAnyTask,
            getTaskPermissions,
        },
        setPage,
        setFilter,
        setConfirmDeleteTask,
        updateForm,
        openCreateModal,
        openEditModal,
        closeTaskModal,
        refreshTasks,
        handleSubmitTask,
        handleStatusChange,
        handleConfirmDeleteTask,
    };
}
