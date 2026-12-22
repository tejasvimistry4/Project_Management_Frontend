"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import {
    INITIAL_MILESTONE_FORM,
    buildUpdateMilestonePayload,
    milestoneToFormState,
    validateMilestoneForm,
} from "@/constants/milestone";
import {
    canManageMilestones,
    getEffectiveProjectRole,
} from "@/lib/permissions";
import { milestoneService } from "@/services/milestone/milestone-service";
import { projectService } from "@/services/project/project.service";
import { taskService } from "@/services/task/task.service";
import { useAuthStore } from "@/store/auth.store";
import { useMilestoneStore } from "@/store/milestone.store";
import type { MilestoneFormState } from "@/types/milestone";
import type { ProjectMember } from "@/types/project-member";
import type { Task } from "@/types/task";
import { getApiErrorMessage } from "@/utils/api-error";
import { pluralize } from "@/utils/string";

export function useMilestoneDetails(milestoneId?: string) {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const { selectedMilestone: milestone, setSelectedMilestone: setMilestone } =
        useMilestoneStore();

    const [detailsState, setDetailsState] = useState({
        members: [] as ProjectMember[],
        projectTasks: [] as Task[],
        loading: Boolean(milestoneId),
        tasksLoading: false,
        error: "",
    });
    const [actionState, setActionState] = useState({
        deleting: false,
        linking: false,
        unlinkingTaskId: null as string | null,
        isDeleteConfirmOpen: false,
        confirmUnlinkTaskId: null as string | null,
    });
    const [editModalState, setEditModalState] = useState({
        isOpen: false,
        form: INITIAL_MILESTONE_FORM,
        error: "",
        saving: false,
    });
    const [linkModalState, setLinkModalState] = useState({
        isOpen: false,
        selectedTaskIds: [] as string[],
        search: "",
        error: "",
    });

    const loadMilestone = useCallback(
        async (id: string) => {
            setDetailsState((prev) => ({
                ...prev,
                loading: true,
                error: "",
            }));
            try {
                const data = await milestoneService.getMilestone(id);
                setMilestone(data);

                try {
                    const members = await projectService.getProjectMembers(
                        data.projectId,
                    );
                    setDetailsState((prev) => ({ ...prev, members }));
                } catch {
                    setDetailsState((prev) => ({ ...prev, members: [] }));
                }
            } catch (err) {
                setMilestone(null);
                setDetailsState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load milestone.",
                    ),
                }));
            } finally {
                setDetailsState((prev) => ({ ...prev, loading: false }));
            }
        },
        [setMilestone],
    );

    useEffect(() => {
        if (!milestoneId) return;
        void loadMilestone(milestoneId);
        return () => {
            setMilestone(null);
        };
    }, [loadMilestone, milestoneId, setMilestone]);

    const canManage = useMemo(
        () =>
            canManageMilestones(
                getEffectiveProjectRole(
                    user?.role,
                    detailsState.members,
                    user?.id,
                ),
            ),
        [detailsState.members, user?.id, user?.role],
    );

    const openEditModal = useCallback(() => {
        if (!milestone) return;
        setEditModalState({
            isOpen: true,
            form: milestoneToFormState(milestone),
            error: "",
            saving: false,
        });
    }, [milestone]);

    const resetEditModal = useCallback(() => {
        setEditModalState({
            isOpen: false,
            form: INITIAL_MILESTONE_FORM,
            error: "",
            saving: false,
        });
    }, []);

    const closeEditModal = useCallback(() => {
        if (!editModalState.saving) resetEditModal();
    }, [editModalState.saving, resetEditModal]);

    const handleUpdateMilestone = useCallback(
        async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            if (!milestone) return;

            const { form } = editModalState;
            setEditModalState((prev) => ({ ...prev, error: "" }));
            const validationError = validateMilestoneForm(form, false);
            if (validationError) {
                setEditModalState((prev) => ({
                    ...prev,
                    error: validationError,
                }));
                return;
            }

            setEditModalState((prev) => ({ ...prev, saving: true }));
            try {
                const updated = await milestoneService.updateMilestone(
                    milestone.id,
                    buildUpdateMilestonePayload(form),
                );
                setMilestone(updated);
                resetEditModal();
                toast.success("Milestone updated successfully.");
            } catch (err) {
                setEditModalState((prev) => ({
                    ...prev,
                    saving: false,
                    error: getApiErrorMessage(
                        err,
                        "Failed to update milestone.",
                    ),
                }));
            }
        },
        [editModalState, milestone, resetEditModal, setMilestone],
    );

    const setIsDeleteConfirmOpen = useCallback((isOpen: boolean) => {
        setActionState((prev) => ({ ...prev, isDeleteConfirmOpen: isOpen }));
    }, []);

    const handleDeleteMilestone = useCallback(async () => {
        if (!milestone) return;
        setActionState((prev) => ({ ...prev, deleting: true }));
        try {
            const res = await milestoneService.deleteMilestone(milestone.id);
            toast.success(res.message || "Milestone deleted successfully.");
            setMilestone(null);
            router.replace("/milestones");
        } catch (err) {
            toast.error(
                getApiErrorMessage(err, "Failed to delete milestone."),
            );
            setActionState((prev) => ({
                ...prev,
                deleting: false,
                isDeleteConfirmOpen: false,
            }));
        }
    }, [milestone, router, setMilestone]);

    const openLinkModal = useCallback(async () => {
        if (!milestone) return;
        setLinkModalState({
            isOpen: true,
            selectedTaskIds: [],
            search: "",
            error: "",
        });
        setDetailsState((prev) => ({ ...prev, tasksLoading: true }));

        try {
            const res = await taskService.getTasks({
                projectId: milestone.projectId,
                limit: 100,
            });
            setDetailsState((prev) => ({
                ...prev,
                projectTasks: res.data,
                tasksLoading: false,
            }));
        } catch (err) {
            setLinkModalState((prev) => ({
                ...prev,
                error: getApiErrorMessage(err, "Failed to load project tasks."),
            }));
            setDetailsState((prev) => ({ ...prev, tasksLoading: false }));
        }
    }, [milestone]);

    const closeLinkModal = useCallback(() => {
        if (actionState.linking) return;
        setLinkModalState({
            isOpen: false,
            selectedTaskIds: [],
            search: "",
            error: "",
        });
    }, [actionState.linking]);

    const toggleTaskSelection = useCallback((taskId: string) => {
        setLinkModalState((prev) => ({
            ...prev,
            selectedTaskIds: prev.selectedTaskIds.includes(taskId)
                ? prev.selectedTaskIds.filter((id) => id !== taskId)
                : [...prev.selectedTaskIds, taskId],
        }));
    }, []);

    const availableTasks = useMemo(() => {
        if (!milestone) return [];
        const linkedIds = new Set(milestone.tasks.map((item) => item.taskId));
        const query = linkModalState.search.trim().toLowerCase();

        return detailsState.projectTasks.filter((task) => {
            if (linkedIds.has(task.id) || task.deletedAt) return false;
            if (!query) return true;
            return (
                task.title.toLowerCase().includes(query) ||
                task.status.toLowerCase().includes(query)
            );
        });
    }, [detailsState.projectTasks, linkModalState.search, milestone]);

    const handleLinkTasks = useCallback(
        async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            if (!milestone) return;

            const { selectedTaskIds } = linkModalState;
            if (selectedTaskIds.length === 0) {
                setLinkModalState((prev) => ({
                    ...prev,
                    error: "Select at least one task to link.",
                }));
                return;
            }

            setLinkModalState((prev) => ({ ...prev, error: "" }));
            setActionState((prev) => ({ ...prev, linking: true }));
            try {
                const updated = await milestoneService.linkTasks(milestone.id, {
                    taskIds: selectedTaskIds,
                });
                setMilestone(updated);
                setLinkModalState((prev) => ({
                    ...prev,
                    isOpen: false,
                    selectedTaskIds: [],
                }));
                toast.success(
                    `Linked ${selectedTaskIds.length} ${pluralize(selectedTaskIds.length, "task")} to milestone.`,
                );
            } catch (err) {
                setLinkModalState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(err, "Failed to link tasks."),
                }));
            } finally {
                setActionState((prev) => ({ ...prev, linking: false }));
            }
        },
        [linkModalState, milestone, setMilestone],
    );

    const setConfirmUnlinkTaskId = useCallback((taskId: string | null) => {
        setActionState((prev) => ({ ...prev, confirmUnlinkTaskId: taskId }));
    }, []);

    const handleConfirmUnlinkTask = useCallback(async () => {
        if (!milestone || !actionState.confirmUnlinkTaskId) return;
        const taskId = actionState.confirmUnlinkTaskId;
        setActionState((prev) => ({ ...prev, unlinkingTaskId: taskId }));
        try {
            const res = await milestoneService.unlinkTask(milestone.id, taskId);
            const refreshed = await milestoneService.getMilestone(milestone.id);
            setMilestone(refreshed);
            setConfirmUnlinkTaskId(null);
            toast.success(
                res.message || "Task unlinked successfully from milestone.",
            );
        } catch (err) {
            toast.error(
                getApiErrorMessage(err, "Failed to unlink task."),
            );
        } finally {
            setActionState((prev) => ({ ...prev, unlinkingTaskId: null }));
        }
    }, [
        actionState.confirmUnlinkTaskId,
        milestone,
        setConfirmUnlinkTaskId,
        setMilestone,
    ]);

    return {
        milestone,
        canManage,
        detailsState,
        actionState,
        editModalState,
        linkModalState,
        availableTasks,
        updateForm: <K extends keyof MilestoneFormState>(
            field: K,
            value: MilestoneFormState[K],
        ) =>
            setEditModalState((prev) => ({
                ...prev,
                form: { ...prev.form, [field]: value },
            })),
        setLinkSearch: (search: string) =>
            setLinkModalState((prev) => ({ ...prev, search })),
        setIsDeleteConfirmOpen,
        setConfirmUnlinkTaskId,
        toggleTaskSelection,
        openEditModal,
        closeEditModal,
        handleUpdateMilestone,
        handleDeleteMilestone,
        openLinkModal,
        closeLinkModal,
        handleLinkTasks,
        handleConfirmUnlinkTask,
    };
}
