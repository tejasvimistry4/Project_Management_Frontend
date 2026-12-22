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
    INITIAL_ISSUE_FORM,
    buildUpdateIssuePayload,
    issueToFormState,
    validateIssueForm,
} from "@/constants/issue";
import {
    canAssignIssue,
    canDeleteIssue,
    canEditIssue,
    canUpdateIssueStatus,
    getEffectiveProjectRole,
} from "@/lib/permissions";
import { getProjectAssigneeOptions } from "@/lib/project-members";
import { issueService } from "@/services/issue/issue.service";
import { projectService } from "@/services/project/project.service";
import { useAuthStore } from "@/store/auth.store";
import { useIssueStore } from "@/store/issue.store";
import type { Issue, IssueFormState, IssueStatus } from "@/types/issue";
import type { ProjectMember } from "@/types/project-member";
import { getApiErrorMessage } from "@/utils/api-error";

export function useIssueDetails(issueId?: string) {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);

    const {
        selectedIssue: issue,
        setSelectedIssue: setIssue,
        history,
        setHistory,
    } = useIssueStore();

    const [detailsState, setDetailsState] = useState({
        members: [] as ProjectMember[],
        loading: Boolean(issueId),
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
        form: INITIAL_ISSUE_FORM,
        error: "",
        saving: false,
    });

    const openModal = useCallback((nextForm: IssueFormState) => {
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
            form: INITIAL_ISSUE_FORM,
            error: "",
            saving: false,
        });
    }, []);

    const closeModal = useCallback(() => {
        if (!editModalState.saving) resetAndCloseModal();
    }, [editModalState.saving, resetAndCloseModal]);

    const updateForm = useCallback(
        <K extends keyof IssueFormState>(field: K, value: IssueFormState[K]) => {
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
                const historyData = await issueService.getIssueHistory(id);
                setHistory(historyData);
                setDetailsState((prev) => ({ ...prev, historyError: "" }));
                setIssue((prev) =>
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
                        "Failed to load issue history.",
                    ),
                }));
            }
        },
        [setHistory, setIssue],
    );

    useEffect(() => {
        if (!issueId) return;

        let cancelled = false;

        const loadIssue = async () => {
            await Promise.resolve();
            if (cancelled) return;

            setDetailsState((prev) => ({
                ...prev,
                loading: true,
                error: "",
                historyError: "",
            }));

            try {
                const issueData = await issueService.getIssue(issueId);
                if (cancelled) return;

                setIssue(issueData);
                setDetailsState((prev) => ({ ...prev, membersLoading: true }));

                const [historyResult, membersResult] = await Promise.allSettled([
                    issueService.getIssueHistory(issueId),
                    projectService.getProjectMembers(issueData.projectId),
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
                                "Failed to load issue history.",
                            )
                            : "",
                }));
            } catch (err) {
                if (cancelled) return;
                setIssue(null);
                setDetailsState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load issue details.",
                    ),
                }));
            } finally {
                if (!cancelled) {
                    setDetailsState((prev) => ({ ...prev, loading: false }));
                }
            }
        };

        void loadIssue();

        return () => {
            cancelled = true;
            setIssue(null);
            setHistory([]);
        };
    }, [issueId, setHistory, setIssue]);

    const openEditModal = useCallback(() => {
        if (!issue) return;
        openModal(issueToFormState(issue));
    }, [issue, openModal]);

    const applyIssueUpdate = useCallback(
        async (
            mutation: (targetIssue: Issue) => Promise<Issue>,
            successMessage: string,
            fallbackError: string,
        ) => {
            if (!issue) return false;
            setActionState((prev) => ({ ...prev, mutating: true }));
            try {
                const updated = await mutation(issue);
                setIssue(updated);
                toast.success(successMessage);
                await reloadHistory(issue.id);
                return true;
            } catch (err) {
                toast.error(getApiErrorMessage(err, fallbackError));
                return false;
            } finally {
                setActionState((prev) => ({ ...prev, mutating: false }));
            }
        },
        [issue, reloadHistory, setIssue],
    );

    const handleUpdateIssue = useCallback(
        async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            if (!issue) return;
            const { form } = editModalState;
            setEditModalState((prev) => ({ ...prev, error: "" }));

            const validationError = validateIssueForm(form);
            if (validationError) {
                setEditModalState((prev) => ({
                    ...prev,
                    error: validationError,
                }));
                return;
            }

            const effectiveRole = getEffectiveProjectRole(
                user?.role,
                detailsState.members,
                user?.id,
            );
            const payload = buildUpdateIssuePayload(form);
            if (!canAssignIssue(effectiveRole)) {
                delete payload.assigneeId;
            }

            setEditModalState((prev) => ({ ...prev, saving: true }));
            try {
                const updated = await issueService.updateIssue(
                    issue.id,
                    payload,
                );
                setIssue(updated);
                resetAndCloseModal();
                toast.success("Issue updated.");
                await reloadHistory(issue.id);
            } catch (err) {
                setEditModalState((prev) => ({
                    ...prev,
                    saving: false,
                    error: getApiErrorMessage(err, "Failed to update issue."),
                }));
            }
        },
        [
            detailsState.members,
            editModalState,
            issue,
            reloadHistory,
            resetAndCloseModal,
            setIssue,
            user?.id,
            user?.role,
        ],
    );

    const handleStatusChange = useCallback(
        async (nextStatus: IssueStatus) => {
            if (!issue || issue.status === nextStatus) return;
            await applyIssueUpdate(
                (target) =>
                    issueService.updateIssueStatus(target.id, {
                        status: nextStatus,
                    }),
                "Issue status updated.",
                "Failed to update issue status.",
            );
        },
        [applyIssueUpdate, issue],
    );

    const handleAssignChange = useCallback(
        async (nextAssigneeId: string) => {
            const normalized = nextAssigneeId || null;
            if (!issue || issue.assigneeId === normalized) return;
            await applyIssueUpdate(
                (target) =>
                    issueService.assignIssue(target.id, {
                        assigneeId: normalized,
                    }),
                normalized ? "Issue assigned." : "Issue unassigned.",
                "Failed to assign issue.",
            );
        },
        [applyIssueUpdate, issue],
    );

    const handleDeleteIssue = useCallback(async () => {
        if (!issue) return;
        setActionState((prev) => ({ ...prev, deleting: true }));
        try {
            await issueService.deleteIssue(issue.id);
            toast.success("Issue deleted.");
            setActionState((prev) => ({
                ...prev,
                isDeleteConfirmOpen: false,
            }));
            router.replace("/issues");
        } catch (err) {
            toast.error(getApiErrorMessage(err, "Failed to delete issue."));
        } finally {
            setActionState((prev) => ({ ...prev, deleting: false }));
        }
    }, [issue, router]);

    const assigneeOptions = useMemo(
        () => getProjectAssigneeOptions(detailsState.members, false),
        [detailsState.members],
    );

    const assigneeModalOptions = useMemo(
        () => getProjectAssigneeOptions(detailsState.members),
        [detailsState.members],
    );

    const memberNamesById = useMemo(
        () =>
            new Map(
                detailsState.members.map((member) => [
                    member.userId,
                    member.user.name,
                ]),
            ),
        [detailsState.members],
    );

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
            canEdit: canEditIssue(effectiveRole, issue?.assigneeId, user?.id),
            canUpdateStatus: canUpdateIssueStatus(
                effectiveRole,
                issue?.assigneeId,
                user?.id,
            ),
            canAssign: canAssignIssue(effectiveRole),
            canDelete: canDeleteIssue(effectiveRole),
        }),
        [effectiveRole, issue?.assigneeId, user?.id],
    );

    return {
        issue,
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
        setIsDeleteConfirmOpen: (open: boolean) =>
            setActionState((prev) => ({
                ...prev,
                isDeleteConfirmOpen: open,
            })),
        updateForm,
        openEditModal,
        closeEditModal: closeModal,
        handleUpdateIssue,
        handleStatusChange,
        handleAssignChange,
        handleDeleteIssue,
    };
}
