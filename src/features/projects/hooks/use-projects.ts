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

import type {
    ProjectConfirmAction,
    ProjectFormState,
} from "@/features/projects/types";
import { useDebounce } from "@/hooks/use-debounce";
import { toDateInputValue } from "@/utils/date";
import { canManageProjects as hasProjectManagementAccess } from "@/lib/permissions";
import {
    validateDateRange,
    validateLength,
    validateRequired,
} from "@/utils/validation";
import { organizationService } from "@/services/organization/organization.service";
import { projectService } from "@/services/project/project.service";
import { useAuthStore } from "@/store/auth.store";
import { useOrganizationStore } from "@/store/organization.store";
import { useProjectStore } from "@/store/project.store";
import type {
    CreateProjectRequest,
    Project,
    ProjectFilters,
    ProjectStatus,
    UpdateProjectRequest,
} from "@/types/project";
import { getApiErrorMessage } from "@/utils/api-error";

const initialForm: ProjectFormState = {
    organizationId: "",
    name: "",
    description: "",
    status: "PLANNED",
    startDate: "",
    endDate: "",
};

function matchesProjectFilters(project: Project, filters: ProjectFilters): boolean {
    if (filters.organizationId && project.organizationId !== filters.organizationId) {
        return false;
    }
    if (filters.status && project.status !== filters.status) {
        return false;
    }
    if (!filters.includeArchived && project.archivedAt) {
        return false;
    }
    if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesName = project.name.toLowerCase().includes(query);
        const matchesDesc =
            project.description?.toLowerCase().includes(query) ?? false;
        if (!matchesName && !matchesDesc) return false;
    }
    return true;
}

/**
 * Manages projects listing, filtering, create/edit modal state, and archive/delete actions.
 */
export function useProjects() {
    const user = useAuthStore((state) => state.user);
    const canManageProjects = hasProjectManagementAccess(user?.role);

    const { projects, setProjects } = useProjectStore();
    const { organizations, setOrganizations } = useOrganizationStore();

    const [status, setStatus] = useState({
        loading: true,
        organizationsLoading: organizations.length === 0,
        pageError: "",
    });
    const [confirmState, setConfirmState] = useState<{
        confirmAction: ProjectConfirmAction | null;
        actionProjectId: string | null;
    }>({
        confirmAction: null,
        actionProjectId: null,
    });
    const [filters, setFilters] = useState({
        searchInput: "",
        organizationFilter: "",
        statusFilter: "",
        includeArchived: true,
    });
    const [modalState, setModalState] = useState({
        isOpen: false,
        editingProject: null as Project | null,
        form: initialForm,
        error: "",
        saving: false,
    });
    const projectsRequestSeq = useRef(0);
    const debouncedSearch = useDebounce(filters.searchInput, 300);

    const appliedFilters = useMemo<ProjectFilters>(
        () => ({
            search: debouncedSearch.trim() || undefined,
            organizationId: filters.organizationFilter || undefined,
            status: (filters.statusFilter as ProjectStatus) || undefined,
            includeArchived: filters.includeArchived,
        }),
        [
            debouncedSearch,
            filters.organizationFilter,
            filters.statusFilter,
            filters.includeArchived,
        ],
    );

    const loadOrganizations = useCallback(async () => {
        if (useOrganizationStore.getState().organizations.length > 0) {
            setStatus((prev) => ({ ...prev, organizationsLoading: false }));
            return;
        }
        try {
            const data = await organizationService.getOrganizations();
            setOrganizations(data);
        } catch (error) {
            setStatus((prev) => ({
                ...prev,
                pageError: getApiErrorMessage(
                    error,
                    "Failed to load organizations.",
                ),
            }));
        } finally {
            setStatus((prev) => ({ ...prev, organizationsLoading: false }));
        }
    }, [setOrganizations]);

    const loadProjects = useCallback(
        async (nextFilters: ProjectFilters) => {
            const requestId = ++projectsRequestSeq.current;
            setStatus((prev) => ({ ...prev, loading: true }));
            try {
                const data = await projectService.getProjects(nextFilters);
                if (requestId !== projectsRequestSeq.current) return;
                setStatus((prev) => ({ ...prev, pageError: "" }));
                setProjects(data);
            } catch (error) {
                if (requestId !== projectsRequestSeq.current) return;
                setStatus((prev) => ({
                    ...prev,
                    pageError: getApiErrorMessage(
                        error,
                        "Failed to load projects.",
                    ),
                }));
            } finally {
                if (requestId === projectsRequestSeq.current) {
                    setStatus((prev) => ({ ...prev, loading: false }));
                }
            }
        },
        [setProjects],
    );

    useEffect(() => {
        void Promise.resolve().then(() => loadOrganizations());
    }, [loadOrganizations]);

    useEffect(() => {
        void Promise.resolve().then(() => loadProjects(appliedFilters));
    }, [appliedFilters, loadProjects]);

    function openModal(project: Project | null, nextForm: ProjectFormState) {
        setModalState({
            isOpen: true,
            editingProject: project,
            form: nextForm,
            error: "",
            saving: false,
        });
    }

    function openCreateModal() {
        openModal(null, {
            ...initialForm,
            organizationId: organizations[0]?.id || "",
        });
    }

    function openEditModal(project: Project) {
        openModal(project, {
            organizationId: project.organizationId,
            name: project.name,
            description: project.description ?? "",
            status: project.status,
            startDate: toDateInputValue(project.startDate),
            endDate: toDateInputValue(project.endDate),
        });
    }

    function resetProjectModal() {
        setModalState({
            isOpen: false,
            editingProject: null,
            form: initialForm,
            error: "",
            saving: false,
        });
    }

    function closeProjectModal() {
        if (!modalState.saving) resetProjectModal();
    }

    function applyUpdatedProject(updated: Project) {
        setProjects((prev) =>
            matchesProjectFilters(updated, appliedFilters)
                ? prev.map((item) =>
                      item.id === updated.id ? { ...item, ...updated } : item,
                  )
                : prev.filter((item) => item.id !== updated.id),
        );
    }

    function refreshProjects() {
        setStatus((prev) => ({ ...prev, pageError: "" }));
        void loadProjects(appliedFilters);
    }

    async function handleSubmitProject(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const { editingProject, form } = modalState;
        const setFormError = (error: string) =>
            setModalState((prev) => ({ ...prev, error }));

        setFormError("");

        if (!canManageProjects) {
            setFormError(
                "Only Admins and Project Managers can manage projects.",
            );
            return;
        }

        const validationError =
            (!editingProject && !form.organizationId
                ? "Please select an organization."
                : undefined) ??
            validateRequired(form.name, "Project name") ??
            validateLength(form.name, "Project name", {
                min: 2,
                max: 150,
            }) ??
            validateLength(form.description, "Description", {
                max: 1000,
            }) ??
            validateDateRange(form.startDate, form.endDate);

        if (validationError) {
            setFormError(validationError);
            return;
        }

        setModalState((prev) => ({ ...prev, saving: true }));

        try {
            const commonPayload = {
                name: form.name.trim(),
                description: form.description.trim() || undefined,
                status: form.status,
                startDate: form.startDate || undefined,
                endDate: form.endDate || undefined,
            };

            if (editingProject) {
                const payload: UpdateProjectRequest = commonPayload;
                const updated = await projectService.updateProject(
                    editingProject.id,
                    payload,
                );
                applyUpdatedProject(updated);
                toast.success("Project updated successfully.");
            } else {
                const payload: CreateProjectRequest = {
                    organizationId: form.organizationId,
                    ...commonPayload,
                };
                const created = await projectService.createProject(payload);
                if (matchesProjectFilters(created, appliedFilters)) {
                    setProjects((prev) => [created, ...prev]);
                }
                toast.success("Project created successfully.");
            }

            resetProjectModal();
        } catch (error) {
            setModalState((prev) => ({
                ...prev,
                saving: false,
                error: getApiErrorMessage(
                    error,
                    editingProject
                        ? "Failed to update project."
                        : "Failed to create project.",
                ),
            }));
        }
    }

    async function handleConfirmProjectAction() {
        if (!confirmState.confirmAction || !canManageProjects) return;

        const { type, project } = confirmState.confirmAction;
        const action = project.archivedAt ? "unarchive" : "archive";

        setConfirmState((prev) => ({ ...prev, actionProjectId: project.id }));
        setStatus((prev) => ({ ...prev, pageError: "" }));

        try {
            if (type === "delete") {
                await projectService.deleteProject(project.id);
                setProjects((prev) =>
                    prev.filter((item) => item.id !== project.id),
                );
                toast.success("Project deleted successfully.");
            } else {
                const updated = project.archivedAt
                    ? await projectService.unarchiveProject(project.id)
                    : await projectService.archiveProject(project.id);
                applyUpdatedProject(updated);
                toast.success(
                    project.archivedAt
                        ? "Project unarchived successfully."
                        : "Project archived successfully.",
                );
            }
        } catch (error) {
            toast.error(
                getApiErrorMessage(
                    error,
                    type === "delete"
                        ? "Failed to delete project."
                        : `Failed to ${action} project.`,
                ),
            );
        } finally {
            setConfirmState({ confirmAction: null, actionProjectId: null });
        }
    }

    return {
        canManageProjects,
        projects,
        organizations,
        status,
        confirmState,
        filters,
        modalState,
        setConfirmAction: (confirmAction: ProjectConfirmAction | null) =>
            setConfirmState((prev) => ({ ...prev, confirmAction })),
        setFilter: <K extends keyof typeof filters>(
            field: K,
            value: (typeof filters)[K],
        ) => setFilters((prev) => ({ ...prev, [field]: value })),
        updateForm: (field: keyof ProjectFormState, value: string) =>
            setModalState((prev) => ({
                ...prev,
                form: {
                    ...prev.form,
                    [field]: value as ProjectFormState[typeof field],
                },
            })),
        openCreateModal,
        openEditModal,
        closeProjectModal,
        refreshProjects,
        handleSubmitProject,
        handleConfirmProjectAction,
    };
}
