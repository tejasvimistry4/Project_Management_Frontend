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
    INITIAL_ISSUE_FORM,
    ISSUE_PRIORITY_OPTIONS,
    ISSUE_SEVERITY_OPTIONS,
    ISSUE_STATUS_OPTIONS,
    buildCreateIssuePayload,
    buildUpdateIssuePayload,
    issueToFormState,
    validateIssueForm,
} from "@/constants/issue";
import { useDebounce } from "@/hooks/use-debounce";
import {
    canAssignIssue,
    canCreateIssue,
    canDeleteIssue,
    canEditIssue,
    canUpdateIssueStatus,
    getEffectiveProjectRole,
    type EffectiveProjectRole,
} from "@/lib/permissions";
import { getProjectAssigneeOptions } from "@/lib/project-members";
import { issueService } from "@/services/issue/issue.service";
import { projectService } from "@/services/project/project.service";
import { useAuthStore } from "@/store/auth.store";
import { useIssueStore } from "@/store/issue.store";
import { useProjectStore } from "@/store/project.store";
import type {
    Issue,
    IssueFilters,
    IssueFormState,
    IssuePriority,
    IssueSeverity,
    IssueStatus,
} from "@/types/issue";
import type { ProjectMember } from "@/types/project-member";
import { getApiErrorMessage } from "@/utils/api-error";
import { toggleBusyId } from "@/utils/async";
import { pluralize } from "@/utils/string";

const ISSUES_PAGE_LIMIT = 20;

const STATUS_FILTER_OPTIONS = [
    { value: "ALL", label: "All statuses" },
    ...ISSUE_STATUS_OPTIONS,
];

const SEVERITY_FILTER_OPTIONS = [
    { value: "ALL", label: "All severities" },
    ...ISSUE_SEVERITY_OPTIONS,
];

const PRIORITY_FILTER_OPTIONS = [
    { value: "ALL", label: "All priorities" },
    ...ISSUE_PRIORITY_OPTIONS,
];

export function useIssues() {
    const user = useAuthStore((state) => state.user);
    const { issues, setIssues, meta, setMeta } = useIssueStore();
    const { projects, setProjects } = useProjectStore();

    const [dataState, setDataState] = useState({
        members: [] as ProjectMember[],
        loading: true,
        projectsLoading: projects.length === 0,
        membersLoading: false,
        error: "",
    });
    const [actionState, setActionState] = useState({
        busyIssueIds: {} as Record<string, boolean>,
        confirmDeleteIssue: null as Issue | null,
    });
    const [queryState, setQueryState] = useState({
        search: "",
        statusFilter: "ALL",
        severityFilter: "ALL",
        priorityFilter: "ALL",
        page: 1,
    });
    const [modalState, setModalState] = useState({
        isOpen: false,
        editingIssue: null as Issue | null,
        form: INITIAL_ISSUE_FORM,
        error: "",
        saving: false,
    });

    const openIssueModal = useCallback(
        (nextForm: IssueFormState = INITIAL_ISSUE_FORM, item: Issue | null = null) => {
            setModalState({
                isOpen: true,
                editingIssue: item,
                form: nextForm,
                error: "",
                saving: false,
            });
        },
        [],
    );

    const resetAndCloseIssueModal = useCallback(() => {
        setModalState({
            isOpen: false,
            editingIssue: null,
            form: INITIAL_ISSUE_FORM,
            error: "",
            saving: false,
        });
    }, []);

    const closeIssueModal = useCallback(() => {
        if (!modalState.saving) resetAndCloseIssueModal();
    }, [modalState.saving, resetAndCloseIssueModal]);

    const debouncedSearch = useDebounce(queryState.search, 300);
    const requestSeqRef = useRef(0);
    const membersCacheRef = useRef<Record<string, ProjectMember[]>>({});

    const appliedFilters = useMemo<IssueFilters>(
        () => ({
            page: queryState.page,
            limit: ISSUES_PAGE_LIMIT,
            ...(debouncedSearch.trim()
                ? { search: debouncedSearch.trim() }
                : {}),
            ...(queryState.statusFilter !== "ALL"
                ? { status: queryState.statusFilter as IssueStatus }
                : {}),
            ...(queryState.severityFilter !== "ALL"
                ? { severity: queryState.severityFilter as IssueSeverity }
                : {}),
            ...(queryState.priorityFilter !== "ALL"
                ? { priority: queryState.priorityFilter as IssuePriority }
                : {}),
        }),
        [
            queryState.page,
            debouncedSearch,
            queryState.statusFilter,
            queryState.severityFilter,
            queryState.priorityFilter,
        ],
    );

    const fetchIssues = useCallback(
        async (filters: IssueFilters) => {
            const requestId = ++requestSeqRef.current;
            setDataState((prev) => ({ ...prev, loading: true }));
            try {
                const result = await issueService.getIssues(filters);
                if (requestId !== requestSeqRef.current) return;
                setIssues(result.data);
                setMeta(result.meta);
                setDataState((prev) => ({ ...prev, error: "" }));
            } catch (err) {
                if (requestId !== requestSeqRef.current) return;
                setDataState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(err, "Failed to load issues."),
                }));
            } finally {
                if (requestId === requestSeqRef.current) {
                    setDataState((prev) => ({ ...prev, loading: false }));
                }
            }
        },
        [setIssues, setMeta],
    );

    const refreshIssues = useCallback(() => {
        setDataState((prev) => ({ ...prev, error: "" }));
        void fetchIssues(appliedFilters);
    }, [appliedFilters, fetchIssues]);

    useEffect(() => {
        void Promise.resolve().then(() => fetchIssues(appliedFilters));
    }, [appliedFilters, fetchIssues]);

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
        if (!modalState.isOpen || !modalState.form.projectId) {
            setDataState((prev) => ({
                ...prev,
                members: [],
                membersLoading: false,
            }));
            return;
        }

        const cached = membersCacheRef.current[modalState.form.projectId];
        if (cached) {
            setDataState((prev) => ({
                ...prev,
                members: cached,
                membersLoading: false,
            }));
            return;
        }

        let cancelled = false;
        setDataState((prev) => ({ ...prev, membersLoading: true }));

        projectService
            .getProjectMembers(modalState.form.projectId)
            .then((data) => {
                if (cancelled) return;
                membersCacheRef.current[modalState.form.projectId] = data;
                setDataState((prev) => ({ ...prev, members: data }));
            })
            .catch(() => {
                if (!cancelled) {
                    setDataState((prev) => ({ ...prev, members: [] }));
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setDataState((prev) => ({
                        ...prev,
                        membersLoading: false,
                    }));
                }
            });

        return () => {
            cancelled = true;
        };
    }, [modalState.isOpen, modalState.form.projectId]);

    const setIssueBusy = useCallback((issueId: string, busy: boolean) => {
        setActionState((prev) => ({
            ...prev,
            busyIssueIds: toggleBusyId(prev.busyIssueIds, issueId, busy),
        }));
    }, []);

    const updateForm = useCallback(
        <K extends keyof IssueFormState>(key: K, value: IssueFormState[K]) => {
            setModalState((prev) => ({
                ...prev,
                form:
                    key === "projectId"
                        ? { ...prev.form, projectId: String(value), assigneeId: "" }
                        : { ...prev.form, [key]: value },
            }));
        },
        [],
    );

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
                canCreateIssue(projectRoleById.get(project.id)),
            ),
        [projectRoleById, projects],
    );

    const canCreateAnyIssue = creatableProjects.length > 0;

    const modalProjectRole = modalState.form.projectId
        ? (projectRoleById.get(modalState.form.projectId) ??
            getEffectiveProjectRole(user?.role, undefined, user?.id))
        : getEffectiveProjectRole(user?.role, undefined, user?.id);

    const canAssignInModal = canAssignIssue(modalProjectRole);

    const openCreateModal = useCallback(() => {
        openIssueModal({
            ...INITIAL_ISSUE_FORM,
            projectId: creatableProjects[0]?.id ?? "",
        });
    }, [creatableProjects, openIssueModal]);

    const openEditModal = useCallback(
        (issue: Issue) => {
            openIssueModal(issueToFormState(issue), issue);
        },
        [openIssueModal],
    );

    const handleSubmitIssue = useCallback(
        async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const { editingIssue, form } = modalState;
            setModalState((prev) => ({ ...prev, error: "" }));

            const validationError = validateIssueForm(form, !editingIssue);
            if (validationError) {
                setModalState((prev) => ({ ...prev, error: validationError }));
                return;
            }

            setModalState((prev) => ({ ...prev, saving: true }));
            try {
                if (editingIssue) {
                    const payload = buildUpdateIssuePayload(form);
                    if (!canAssignInModal) {
                        delete payload.assigneeId;
                    }
                    const updated = await issueService.updateIssue(
                        editingIssue.id,
                        payload,
                    );
                    setIssues((prev) =>
                        prev.map((item) =>
                            item.id === updated.id ? updated : item,
                        ),
                    );
                    toast.success("Issue updated.");
                } else {
                    await issueService.createIssue(
                        buildCreateIssuePayload(form),
                    );
                    toast.success("Issue created.");
                    if (queryState.page !== 1) {
                        setQueryState((prev) => ({ ...prev, page: 1 }));
                    } else {
                        await fetchIssues(appliedFilters);
                    }
                }
                resetAndCloseIssueModal();
            } catch (err) {
                setModalState((prev) => ({
                    ...prev,
                    saving: false,
                    error: getApiErrorMessage(
                        err,
                        editingIssue
                            ? "Failed to update issue."
                            : "Failed to create issue.",
                    ),
                }));
            }
        },
        [
            appliedFilters,
            canAssignInModal,
            fetchIssues,
            modalState,
            queryState.page,
            resetAndCloseIssueModal,
            setIssues,
        ],
    );

    const handleStatusChange = useCallback(
        async (issue: Issue, nextStatus: IssueStatus) => {
            if (issue.status === nextStatus) return;

            setIssueBusy(issue.id, true);
            try {
                const updated = await issueService.updateIssueStatus(issue.id, {
                    status: nextStatus,
                });
                setIssues((prev) =>
                    prev.map((item) =>
                        item.id === updated.id ? updated : item,
                    ),
                );
                toast.success("Issue status updated.");
            } catch (err) {
                toast.error(
                    getApiErrorMessage(err, "Failed to update issue status."),
                );
            } finally {
                setIssueBusy(issue.id, false);
            }
        },
        [setIssueBusy, setIssues],
    );

    const handleConfirmDeleteIssue = useCallback(async () => {
        const target = actionState.confirmDeleteIssue;
        if (!target) return;

        setIssueBusy(target.id, true);
        try {
            await issueService.deleteIssue(target.id);
            toast.success("Issue deleted.");
            setActionState((prev) => ({ ...prev, confirmDeleteIssue: null }));

            if (issues.length === 1 && queryState.page > 1) {
                setQueryState((prev) => ({ ...prev, page: prev.page - 1 }));
            } else {
                await fetchIssues(appliedFilters);
            }
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to delete issue."));
        } finally {
            setIssueBusy(target.id, false);
        }
    }, [
        actionState.confirmDeleteIssue,
        appliedFilters,
        fetchIssues,
        issues.length,
        queryState.page,
        setIssueBusy,
    ]);

    const getIssuePermissions = useCallback(
        (issue: Issue) => {
            const role =
                projectRoleById.get(issue.projectId) ??
                getEffectiveProjectRole(user?.role, undefined, user?.id);
            return {
                canEdit: canEditIssue(role, issue.assigneeId, user?.id),
                canUpdateStatus: canUpdateIssueStatus(
                    role,
                    issue.assigneeId,
                    user?.id,
                ),
                canAssign: canAssignIssue(role),
                canDelete: canDeleteIssue(role),
            };
        },
        [projectRoleById, user?.id, user?.role],
    );

    const projectOptions = useMemo(
        () =>
            (modalState.editingIssue ? projects : creatableProjects).map(
                (project) => ({
                    value: project.id,
                    label: project.name,
                }),
            ),
        [creatableProjects, modalState.editingIssue, projects],
    );

    const assigneeOptions = useMemo(
        () => getProjectAssigneeOptions(dataState.members),
        [dataState.members],
    );

    const setFilter = useCallback(
        (
            field:
                | "search"
                | "statusFilter"
                | "severityFilter"
                | "priorityFilter",
            value: string,
        ) => {
            setQueryState((prev) => ({ ...prev, [field]: value, page: 1 }));
        },
        [],
    );

    const totalIssues = meta?.total ?? issues.length;
    const summaryText =
        totalIssues === 0
            ? "No issues found"
            : `${totalIssues} ${pluralize(totalIssues, "issue")}`;

    return {
        issues,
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
            severities: SEVERITY_FILTER_OPTIONS,
            priorities: PRIORITY_FILTER_OPTIONS,
        },
        permissions: {
            canCreateAnyIssue,
            canAssignInModal,
            getIssuePermissions,
        },
        setPage: (page: number) =>
            setQueryState((prev) => ({ ...prev, page })),
        setFilter,
        setConfirmDeleteIssue: (issue: Issue | null) =>
            setActionState((prev) => ({
                ...prev,
                confirmDeleteIssue: issue,
            })),
        updateForm,
        openCreateModal,
        openEditModal,
        closeIssueModal,
        refreshIssues,
        handleSubmitIssue,
        handleStatusChange,
        handleConfirmDeleteIssue,
    };
}
