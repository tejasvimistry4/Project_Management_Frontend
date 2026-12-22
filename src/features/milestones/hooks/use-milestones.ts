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
    INITIAL_MILESTONE_FORM,
    MILESTONE_STATUS_OPTIONS,
    buildCreateMilestonePayload,
    buildUpdateMilestonePayload,
    milestoneToFormState,
    validateMilestoneForm,
} from "@/constants/milestone";
import { useDebounce } from "@/hooks/use-debounce";
import {
    canManageMilestones,
    getEffectiveProjectRole,
    type EffectiveProjectRole,
} from "@/lib/permissions";
import { milestoneService } from "@/services/milestone/milestone-service";
import { projectService } from "@/services/project/project.service";
import { useAuthStore } from "@/store/auth.store";
import { useMilestoneStore } from "@/store/milestone.store";
import { useProjectStore } from "@/store/project.store";
import type {
    Milestone,
    MilestoneFilters,
    MilestoneFormState,
    MilestoneStatus,
} from "@/types/milestone";
import { getApiErrorMessage } from "@/utils/api-error";
import { toggleBusyId } from "@/utils/async";
import { pluralize } from "@/utils/string";

const MILESTONES_PAGE_LIMIT = 20;

const STATUS_FILTER_OPTIONS = [
    { value: "ALL", label: "All statuses" },
    ...MILESTONE_STATUS_OPTIONS,
];

const OVERDUE_FILTER_OPTIONS = [
    { value: "ALL", label: "All timelines" },
    { value: "OVERDUE", label: "Overdue only" },
    { value: "ON_TRACK", label: "On track" },
];

export function useMilestones() {
    const user = useAuthStore((state) => state.user);
    const { milestones, setMilestones, meta, setMeta } = useMilestoneStore();
    const { projects, setProjects } = useProjectStore();

    const [dataState, setDataState] = useState({
        loading: true,
        projectsLoading: projects.length === 0,
        error: "",
    });
    const [actionState, setActionState] = useState({
        busyMilestoneIds: {} as Record<string, boolean>,
        confirmDeleteMilestone: null as Milestone | null,
    });
    const [queryState, setQueryState] = useState({
        search: "",
        projectFilter: "ALL",
        statusFilter: "ALL",
        overdueFilter: "ALL",
        page: 1,
    });
    const [modalState, setModalState] = useState({
        isOpen: false,
        editingMilestone: null as Milestone | null,
        form: INITIAL_MILESTONE_FORM,
        error: "",
        saving: false,
    });

    const debouncedSearch = useDebounce(queryState.search, 300);
    const requestSeqRef = useRef(0);

    const appliedFilters = useMemo<MilestoneFilters>(
        () => ({
            page: queryState.page,
            limit: MILESTONES_PAGE_LIMIT,
            ...(debouncedSearch.trim()
                ? { search: debouncedSearch.trim() }
                : {}),
            ...(queryState.projectFilter !== "ALL"
                ? { projectId: queryState.projectFilter }
                : {}),
            ...(queryState.statusFilter !== "ALL"
                ? { status: queryState.statusFilter as MilestoneStatus }
                : {}),
            ...(queryState.overdueFilter === "OVERDUE"
                ? { isOverdue: true }
                : queryState.overdueFilter === "ON_TRACK"
                  ? { isOverdue: false }
                  : {}),
        }),
        [
            queryState.page,
            debouncedSearch,
            queryState.projectFilter,
            queryState.statusFilter,
            queryState.overdueFilter,
        ],
    );

    const fetchMilestones = useCallback(
        async (filters: MilestoneFilters) => {
            const requestId = ++requestSeqRef.current;
            setDataState((prev) => ({ ...prev, loading: true }));
            try {
                const result = await milestoneService.getMilestones(filters);
                if (requestId !== requestSeqRef.current) return;
                setMilestones(result.data);
                setMeta(result.meta);
                setDataState((prev) => ({ ...prev, error: "" }));
            } catch (err) {
                if (requestId !== requestSeqRef.current) return;
                setDataState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load milestones.",
                    ),
                }));
            } finally {
                if (requestId === requestSeqRef.current) {
                    setDataState((prev) => ({ ...prev, loading: false }));
                }
            }
        },
        [setMeta, setMilestones],
    );

    const refreshMilestones = useCallback(() => {
        setDataState((prev) => ({ ...prev, error: "" }));
        void fetchMilestones(appliedFilters);
    }, [appliedFilters, fetchMilestones]);

    useEffect(() => {
        void Promise.resolve().then(() => fetchMilestones(appliedFilters));
    }, [appliedFilters, fetchMilestones]);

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

    const setPage = useCallback((page: number) => {
        setQueryState((prev) => ({ ...prev, page }));
    }, []);

    const setFilter = useCallback(
        (
            field: "search" | "projectFilter" | "statusFilter" | "overdueFilter",
            value: string,
        ) => {
            setQueryState((prev) => ({ ...prev, [field]: value, page: 1 }));
        },
        [],
    );

    const updateForm = useCallback(
        <K extends keyof MilestoneFormState>(
            field: K,
            value: MilestoneFormState[K],
        ) => {
            setModalState((prev) => ({
                ...prev,
                form: { ...prev.form, [field]: value },
            }));
        },
        [],
    );

    const projectRoleById = useMemo(() => {
        const map = new Map<string, EffectiveProjectRole | null>();
        for (const project of projects) {
            map.set(
                project.id,
                getEffectiveProjectRole(
                    user?.role,
                    project.members,
                    user?.id,
                ),
            );
        }
        return map;
    }, [projects, user?.id, user?.role]);

    const manageableProjects = useMemo(
        () =>
            projects.filter((project) =>
                canManageMilestones(projectRoleById.get(project.id) ?? null),
            ),
        [projectRoleById, projects],
    );

    const canCreateAnyMilestone = manageableProjects.length > 0;

    const canManageMilestone = useCallback(
        (milestone: Milestone) =>
            canManageMilestones(projectRoleById.get(milestone.projectId) ?? null),
        [projectRoleById],
    );

    const openModal = useCallback(
        (milestone: Milestone | null, nextForm: MilestoneFormState) => {
            setModalState({
                isOpen: true,
                editingMilestone: milestone,
                form: nextForm,
                error: "",
                saving: false,
            });
        },
        [],
    );

    const openCreateModal = useCallback(() => {
        const defaultProjectId =
            queryState.projectFilter !== "ALL" &&
            manageableProjects.some((p) => p.id === queryState.projectFilter)
                ? queryState.projectFilter
                : (manageableProjects[0]?.id ?? "");

        openModal(null, {
            ...INITIAL_MILESTONE_FORM,
            projectId: defaultProjectId,
        });
    }, [manageableProjects, openModal, queryState.projectFilter]);

    const openEditModal = useCallback(
        (milestone: Milestone) =>
            openModal(milestone, milestoneToFormState(milestone)),
        [openModal],
    );

    const resetModalState = useCallback(() => {
        setModalState({
            isOpen: false,
            editingMilestone: null,
            form: INITIAL_MILESTONE_FORM,
            error: "",
            saving: false,
        });
    }, []);

    const closeMilestoneModal = useCallback(() => {
        if (!modalState.saving) resetModalState();
    }, [modalState.saving, resetModalState]);

    const handleSubmitMilestone = useCallback(
        async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const { editingMilestone, form } = modalState;
            setModalState((prev) => ({ ...prev, error: "" }));

            const validationError = validateMilestoneForm(
                form,
                !editingMilestone,
            );
            if (validationError) {
                setModalState((prev) => ({ ...prev, error: validationError }));
                return;
            }

            setModalState((prev) => ({ ...prev, saving: true }));
            try {
                if (editingMilestone) {
                    const updated = await milestoneService.updateMilestone(
                        editingMilestone.id,
                        buildUpdateMilestonePayload(form),
                    );
                    setMilestones((prev) =>
                        prev.map((item) =>
                            item.id === updated.id ? updated : item,
                        ),
                    );
                    toast.success("Milestone updated successfully.");
                } else {
                    const created = await milestoneService.createMilestone(
                        buildCreateMilestonePayload(form),
                    );
                    toast.success("Milestone created successfully.");
                    if (queryState.page === 1) {
                        setMilestones((prev) => [created, ...prev]);
                        setMeta((prev) =>
                            prev
                                ? {
                                      ...prev,
                                      total: prev.total + 1,
                                      totalPages: Math.max(
                                          1,
                                          Math.ceil(
                                              (prev.total + 1) / prev.limit,
                                          ),
                                      ),
                                  }
                                : prev,
                        );
                    } else {
                        setPage(1);
                    }
                }
                resetModalState();
            } catch (err) {
                setModalState((prev) => ({
                    ...prev,
                    saving: false,
                    error: getApiErrorMessage(
                        err,
                        "Failed to save milestone.",
                    ),
                }));
            }
        },
        [
            modalState,
            queryState.page,
            resetModalState,
            setMeta,
            setMilestones,
            setPage,
        ],
    );

    const setRowBusy = useCallback((milestoneId: string, busy: boolean) => {
        setActionState((prev) => ({
            ...prev,
            busyMilestoneIds: toggleBusyId(
                prev.busyMilestoneIds,
                milestoneId,
                busy,
            ),
        }));
    }, []);

    const setConfirmDeleteMilestone = useCallback(
        (confirmDeleteMilestone: Milestone | null) => {
            setActionState((prev) => ({ ...prev, confirmDeleteMilestone }));
        },
        [],
    );

    const handleConfirmDeleteMilestone = useCallback(async () => {
        if (!actionState.confirmDeleteMilestone) return;
        const targetId = actionState.confirmDeleteMilestone.id;
        setRowBusy(targetId, true);
        try {
            const res = await milestoneService.deleteMilestone(targetId);
            toast.success(res.message || "Milestone deleted successfully.");
            setConfirmDeleteMilestone(null);

            if (milestones.length <= 1 && queryState.page > 1) {
                setPage(queryState.page - 1);
            } else if (meta && queryState.page < meta.totalPages) {
                void fetchMilestones(appliedFilters);
            } else {
                setMilestones((prev) =>
                    prev.filter((item) => item.id !== targetId),
                );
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
            toast.error(
                getApiErrorMessage(err, "Failed to delete milestone."),
            );
        } finally {
            setRowBusy(targetId, false);
        }
    }, [
        actionState.confirmDeleteMilestone,
        appliedFilters,
        fetchMilestones,
        meta,
        milestones.length,
        queryState.page,
        setConfirmDeleteMilestone,
        setMeta,
        setMilestones,
        setPage,
        setRowBusy,
    ]);

    const projectOptions = useMemo(
        () =>
            (modalState.editingMilestone ? projects : manageableProjects).map(
                (project) => ({
                    value: project.id,
                    label: project.name,
                }),
            ),
        [manageableProjects, modalState.editingMilestone, projects],
    );

    const projectFilterOptions = useMemo(
        () => [
            { value: "ALL", label: "All projects" },
            ...projects.map((project) => ({
                value: project.id,
                label: project.name,
            })),
        ],
        [projects],
    );

    const totalCount = meta?.total ?? milestones.length;
    const summaryText = `Showing ${milestones.length} of ${totalCount} ${pluralize(totalCount, "milestone")}`;

    return {
        milestones,
        meta,
        summaryText,
        dataState,
        queryState,
        actionState,
        modalState,
        options: {
            projects: projectOptions,
            projectFilters: projectFilterOptions,
            statuses: STATUS_FILTER_OPTIONS,
            overdue: OVERDUE_FILTER_OPTIONS,
        },
        permissions: {
            canCreateAnyMilestone,
            canManageMilestone,
        },
        setPage,
        setFilter,
        setConfirmDeleteMilestone,
        updateForm,
        openCreateModal,
        openEditModal,
        closeMilestoneModal,
        refreshMilestones,
        handleSubmitMilestone,
        handleConfirmDeleteMilestone,
    };
}
