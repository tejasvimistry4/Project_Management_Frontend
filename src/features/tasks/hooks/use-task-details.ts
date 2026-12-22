"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import {
    INITIAL_TASK_FORM,
    buildUpdateTaskPayload,
    taskToFormState,
    validateTaskForm,
} from "@/constants/task";
import {
    canAssignTask,
    canDeleteTask,
    canEditTask,
    canUpdateTaskStatus,
    getEffectiveProjectRole,
} from "@/lib/permissions";
import { getProjectAssigneeOptions } from "@/lib/project-members";
import { projectService } from "@/services/project/project.service";
import { taskService } from "@/services/task/task.service";
import { useAuthStore } from "@/store/auth.store";
import { useTaskStore } from "@/store/task.store";
import type { ProjectMember } from "@/types/project-member";
import type { Task, TaskFormState, TaskStatus } from "@/types/task";
import { getApiErrorMessage } from "@/utils/api-error";

export function useTaskDetails(taskId?: string) {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const {
        selectedTask: task,
        setSelectedTask: setTask,
        history,
        setHistory,
    } = useTaskStore();

    const [detailsState, setDetailsState] = useState({
        members: [] as ProjectMember[],
        loading: Boolean(taskId),
        membersLoading: false,
        error: "",
        historyError: "",
    });
    const [actionState, setActionState] = useState({
        mutating: false,
        deleting: false,
        isDeleteConfirmOpen: false,
    });
    const [editModalState, setEditModalState] = useState({
        isOpen: false,
        form: INITIAL_TASK_FORM,
        error: "",
        saving: false,
    });

    const openModal = useCallback((nextForm: TaskFormState) => {
        setEditModalState({
            isOpen: true,
            form: nextForm,
            error: "",
            saving: false,
        });
    }, []);

    const resetAndCloseModal = useCallback(() => {
        setEditModalState({
            isOpen: false,
            form: INITIAL_TASK_FORM,
            error: "",
            saving: false,
        });
    }, []);

    const closeModal = useCallback(() => {
        if (!editModalState.saving) resetAndCloseModal();
    }, [editModalState.saving, resetAndCloseModal]);

    const updateForm = useCallback(
        <K extends keyof TaskFormState>(field: K, value: TaskFormState[K]) => {
            setEditModalState((prev) => ({
                ...prev,
                form: { ...prev.form, [field]: value },
            }));
        },
        [],
    );

    const updating = editModalState.saving || actionState.mutating;

    const reloadHistory = useCallback(
        async (id: string) => {
            try {
                const historyData = await taskService.getTaskHistory(id);
                setHistory(historyData);
                setDetailsState((prev) => ({ ...prev, historyError: "" }));
                setTask((prev) =>
                    prev
                        ? {
                            ...prev,
                            _count: {
                                ...prev._count,
                                histories: historyData.length,
                            },
                        }
                        : prev,
                );
            } catch (err) {
                setDetailsState((prev) => ({
                    ...prev,
                    historyError: getApiErrorMessage(
                        err,
                        "Failed to load task history.",
                    ),
                }));
            }
        },
        [setHistory, setTask],
    );

    useEffect(() => {
        if (!taskId) return;

        let cancelled = false;

        const loadTask = async () => {
            await Promise.resolve();
            if (cancelled) return;

            setDetailsState((prev) => ({
                ...prev,
                loading: true,
                error: "",
                historyError: "",
            }));

            try {
                const taskData = await taskService.getTask(taskId);
                if (cancelled) return;

                setTask(taskData);
                setDetailsState((prev) => ({ ...prev, membersLoading: true }));

                const [historyResult, membersResult] = await Promise.allSettled([
                    taskService.getTaskHistory(taskId),
                    projectService.getProjectMembers(taskData.projectId),
                ]);

                if (cancelled) return;

                if (historyResult.status === "fulfilled") {
                    setHistory(historyResult.value);
                } else {
                    setHistory([]);
                }

                setDetailsState((prev) => ({
                    ...prev,
                    members:
                        membersResult.status === "fulfilled"
                            ? membersResult.value
                            : [],
                    membersLoading: false,
                    historyError:
                        historyResult.status === "rejected"
                            ? getApiErrorMessage(
                                historyResult.reason,
                                "Failed to load task history.",
                            )
                            : "",
                }));
            } catch (err) {
                if (cancelled) return;
                setTask(null);
                setDetailsState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load task details.",
                    ),
                }));
            } finally {
                if (!cancelled) {
                    setDetailsState((prev) => ({ ...prev, loading: false }));
                }
            }
        };

        void loadTask();

        return () => {
            cancelled = true;
        };
    }, [setHistory, setTask, taskId]);

    const openEditModal = useCallback(() => {
        if (!task) return;
        openModal(taskToFormState(task));
    }, [openModal, task]);

    const closeEditModal = useCallback(() => {
        if (updating) return;
        closeModal();
    }, [closeModal, updating]);

    const runTaskMutation = useCallback(
        async (
            mutate: (target: Task) => Promise<Task>,
            successMessage: string,
            fallbackError: string,
        ) => {
            if (!task) return;
            setActionState((prev) => ({ ...prev, mutating: true }));
            try {
                const updated = await mutate(task);
                setTask(updated);
                void reloadHistory(task.id);
                toast.success(successMessage);
            } catch (err) {
                toast.error(getApiErrorMessage(err, fallbackError));
            } finally {
                setActionState((prev) => ({ ...prev, mutating: false }));
            }
        },
        [reloadHistory, setTask, task],
    );

    const handleUpdateTask = useCallback(
        async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            if (!task) return;

            const { form } = editModalState;
            const validationError = validateTaskForm(form);
            if (validationError) {
                setEditModalState((prev) => ({
                    ...prev,
                    error: validationError,
                }));
                return;
            }

            setEditModalState((prev) => ({ ...prev, saving: true, error: "" }));
            try {
                const updated = await taskService.updateTask(
                    task.id,
                    buildUpdateTaskPayload(form),
                );
                setTask(updated);
                void reloadHistory(task.id);
                toast.success("Task updated successfully.");
                resetAndCloseModal();
            } catch (err) {
                setEditModalState((prev) => ({
                    ...prev,
                    saving: false,
                    error: getApiErrorMessage(err, "Failed to update task."),
                }));
            }
        },
        [editModalState, reloadHistory, resetAndCloseModal, setTask, task],
    );

    const handleStatusChange = useCallback(
        async (status: TaskStatus) => {
            if (!task || task.status === status) return;
            await runTaskMutation(
                (target) => taskService.updateTaskStatus(target.id, { status }),
                "Task status updated.",
                "Failed to update task status.",
            );
        },
        [runTaskMutation, task],
    );

    const handleAssignChange = useCallback(
        async (assigneeId: string) => {
            if (!task) return;
            const nextAssigneeId = assigneeId || null;
            if ((task.assigneeId ?? null) === nextAssigneeId) return;

            await runTaskMutation(
                (target) =>
                    taskService.assignTask(target.id, {
                        assigneeId: nextAssigneeId,
                    }),
                nextAssigneeId ? "Task assignee updated." : "Task unassigned.",
                "Failed to assign task.",
            );
        },
        [runTaskMutation, task],
    );

    const handleDeleteTask = useCallback(async () => {
        if (!task) return;
        setActionState((prev) => ({ ...prev, deleting: true }));
        try {
            const res = await taskService.deleteTask(task.id);
            useTaskStore.getState().setTasks((prev) =>
                prev.filter((item) => item.id !== task.id),
            );
            setTask(null);
            toast.success(res.message || "Task deleted successfully.");
            setActionState((prev) => ({ ...prev, isDeleteConfirmOpen: false }));
            router.push("/tasks");
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to delete task."));
            setActionState((prev) => ({ ...prev, deleting: false }));
        }
    }, [router, setTask, task]);

    const assigneeOptions = useMemo(
        () => getProjectAssigneeOptions(detailsState.members, false),
        [detailsState.members],
    );

    const assigneeModalOptions = useMemo(
        () => getProjectAssigneeOptions(detailsState.members, true),
        [detailsState.members],
    );

    const memberNamesById = useMemo(() => {
        const map = new Map<string, string>(
            detailsState.members.map((member) => [
                member.userId,
                member.user.name,
            ]),
        );
        if (task?.assignee) {
            map.set(task.assignee.id, task.assignee.name);
        }
        return map;
    }, [detailsState.members, task]);

    const setIsDeleteConfirmOpen = useCallback((isDeleteConfirmOpen: boolean) => {
        setActionState((prev) => ({ ...prev, isDeleteConfirmOpen }));
    }, []);

    const effectiveRole = useMemo(
        () =>
            getEffectiveProjectRole(
                user?.role,
                detailsState.members,
                user?.id,
            ),
        [detailsState.members, user?.id, user?.role],
    );

    const permissions = useMemo(
        () => ({
            canEdit: canEditTask(effectiveRole),
            canUpdateStatus: canUpdateTaskStatus(effectiveRole),
            canAssign: canAssignTask(effectiveRole),
            canDelete: canDeleteTask(effectiveRole),
        }),
        [effectiveRole],
    );

    return {
        task,
        history,
        detailsState,
        actionState,
        editModalState,
        updating,
        options: {
            assignees: assigneeOptions,
            modalAssignees: assigneeModalOptions,
            memberNamesById,
        },
        permissions,
        setIsDeleteConfirmOpen,
        updateForm,
        openEditModal,
        closeEditModal,
        handleUpdateTask,
        handleStatusChange,
        handleAssignChange,
        handleDeleteTask,
    };
}
