import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
    DEFAULT_ORGANIZATION_MEMBER_ROLE,
    INITIAL_ORGANIZATION_FORM,
} from "@/constants/organization";
import type { OrganizationFormState } from "@/features/organizations/types";
import {
    validateLength,
    validateRequired,
    validateUuid,
} from "@/utils/validation";
import { organizationService } from "@/services/organization/organization.service";
import { userService } from "@/services/user/user.service";
import { useOrganizationStore } from "@/store/organization.store";
import type { UserRole } from "@/types/auth";
import type {
    Organization,
    OrganizationMember,
} from "@/types/organization";
import { getApiErrorMessage } from "@/utils/api-error";

function reportError(
    error: unknown,
    fallback: string,
    setInlineError?: (message: string) => void,
) {
    const message = getApiErrorMessage(error, fallback);
    setInlineError?.(message);
    toast.error(message);
}

export function useOrganizations(isAdmin: boolean) {
    const {
        organizations,
        setOrganizations,
        selectedOrg,
        setSelectedOrg,
        members,
        setMembers,
        knownUsers,
        setKnownUsers,
    } = useOrganizationStore();

    const [listState, setListState] = useState({
        loading: true,
        pageError: "",
        deletingOrgId: null as string | null,
    });
    const [orgModalState, setOrgModalState] = useState({
        isOpen: false,
        editingOrg: null as Organization | null,
        form: INITIAL_ORGANIZATION_FORM,
        error: "",
        saving: false,
    });

    const [membersState, setMembersState] = useState({
        loading: false,
        error: "",
        memberUserId: "",
        newMemberRole: DEFAULT_ORGANIZATION_MEMBER_ROLE as UserRole,
        adding: false,
        busyMemberId: null as string | null,
    });

    const loadOrganizations = useCallback(async () => {
        if (!isAdmin) {
            setListState((prev) => ({ ...prev, loading: false }));
            return;
        }

        setListState((prev) => ({ ...prev, loading: true, pageError: "" }));

        try {
            setOrganizations(await organizationService.getOrganizations());
        } catch (error) {
            setListState((prev) => ({
                ...prev,
                pageError: getApiErrorMessage(
                    error,
                    "Unable to load organizations. Please try again.",
                ),
            }));
        } finally {
            setListState((prev) => ({ ...prev, loading: false }));
        }
    }, [isAdmin, setOrganizations]);

    useEffect(() => {
        void Promise.resolve().then(() => loadOrganizations());
    }, [loadOrganizations]);

    function adjustOrgMemberCount(orgId: string, delta: number) {
        const updateCount = (org: Organization): Organization => ({
            ...org,
            _count: {
                ...org._count,
                members: Math.max(0, org._count.members + delta),
            },
        });

        setOrganizations((prev) =>
            prev.map((org) => (org.id === orgId ? updateCount(org) : org)),
        );
        setSelectedOrg((prev) =>
            prev && prev.id === orgId ? updateCount(prev) : prev,
        );
    }

    async function loadMembers(orgId: string) {
        setMembersState((prev) => ({ ...prev, loading: true, error: "" }));

        try {
            const [currentMembers, allUsers] = await Promise.all([
                organizationService.getMembers(orgId),
                userService.getUsers().catch(() => []),
            ]);

            setMembers(currentMembers);

            const memberIds = new Set(currentMembers.map((m) => m.userId));
            const availableUsers = allUsers
                .filter(
                    (user) =>
                        !memberIds.has(user.id) &&
                        (!user.status || user.status === "ACTIVE"),
                )
                .sort((a, b) => a.name.localeCompare(b.name));

            setKnownUsers(availableUsers);
        } catch (error) {
            setMembersState((prev) => ({
                ...prev,
                error: getApiErrorMessage(
                    error,
                    "Unable to load organization members. Please try again.",
                ),
            }));
        } finally {
            setMembersState((prev) => ({ ...prev, loading: false }));
        }
    }

    function openOrgModal(org: Organization | null = null) {
        setOrgModalState({
            isOpen: true,
            editingOrg: org,
            form: org
                ? { name: org.name, description: org.description ?? "" }
                : INITIAL_ORGANIZATION_FORM,
            error: "",
            saving: false,
        });
    }

    function resetOrgModal() {
        setOrgModalState({
            isOpen: false,
            editingOrg: null,
            form: INITIAL_ORGANIZATION_FORM,
            error: "",
            saving: false,
        });
    }

    function closeOrgModal() {
        if (!orgModalState.saving) resetOrgModal();
    }

    const setOrgFormError = (error: string) =>
        setOrgModalState((prev) => ({ ...prev, error }));

    async function handleSaveOrganization(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        const { editingOrg, form } = orgModalState;
        setOrgFormError("");

        const nameError =
            validateRequired(form.name, "Organization name") ??
            validateLength(form.name, "Organization name", {
                min: 2,
                max: 150,
            });
        if (nameError) {
            setOrgFormError(nameError);
            return;
        }

        const descError = validateLength(
            form.description,
            "Description",
            { max: 1000 },
        );
        if (descError) {
            setOrgFormError(descError);
            return;
        }

        const trimmedDesc = form.description.trim();
        const payload = {
            name: form.name.trim(),
            description: editingOrg
                ? trimmedDesc
                : trimmedDesc || undefined,
        };

        setOrgModalState((prev) => ({ ...prev, saving: true }));

        try {
            if (editingOrg) {
                const updated = await organizationService.updateOrganization(
                    editingOrg.id,
                    payload,
                );
                setOrganizations((prev) =>
                    prev.map((org) =>
                        org.id === updated.id ? { ...org, ...updated } : org,
                    ),
                );
                setSelectedOrg((prev) =>
                    prev && prev.id === updated.id
                        ? { ...prev, ...updated }
                        : prev,
                );
                toast.success("Organization updated successfully.");
            } else {
                const created =
                    await organizationService.createOrganization(payload);
                setOrganizations((prev) => [created, ...prev]);
                toast.success("Organization created successfully.");
            }

            resetOrgModal();
        } catch (error) {
            reportError(
                error,
                editingOrg
                    ? "Unable to update organization. Please try again."
                    : "Unable to create organization. Please try again.",
                setOrgFormError,
            );
            setOrgModalState((prev) => ({ ...prev, saving: false }));
        }
    }

    async function handleDeleteOrganization(org: Organization): Promise<boolean> {
        setListState((prev) => ({ ...prev, deletingOrgId: org.id }));

        try {
            await organizationService.deleteOrganization(org.id);
            setOrganizations((prev) =>
                prev.filter((item) => item.id !== org.id),
            );
            if (selectedOrg?.id === org.id) {
                setSelectedOrg(null);
            }
            toast.success("Organization deleted successfully.");
            return true;
        } catch (error) {
            reportError(
                error,
                "Unable to delete organization. Please try again.",
            );
            return false;
        } finally {
            setListState((prev) => ({ ...prev, deletingOrgId: null }));
        }
    }

    function openMembersPanel(org: Organization) {
        setSelectedOrg(org);
        setMembersState((prev) => ({
            ...prev,
            memberUserId: "",
            newMemberRole: DEFAULT_ORGANIZATION_MEMBER_ROLE,
        }));
        void loadMembers(org.id);
    }

    function closeMembersPanel() {
        setSelectedOrg(null);
        setMembersState((prev) => ({ ...prev, error: "" }));
    }

    async function runMemberTask(
        fallbackMessage: string,
        patchBusy: (busy: boolean) => Partial<typeof membersState>,
        action: () => Promise<void>,
    ): Promise<boolean> {
        setMembersState((prev) => ({ ...prev, ...patchBusy(true), error: "" }));

        try {
            await action();
            return true;
        } catch (error) {
            reportError(error, fallbackMessage, (message) =>
                setMembersState((prev) => ({ ...prev, error: message })),
            );
            return false;
        } finally {
            setMembersState((prev) => ({ ...prev, ...patchBusy(false) }));
        }
    }

    async function handleAddMember(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!selectedOrg) return;

        const targetUserId = membersState.memberUserId.trim();
        const uuidError = validateUuid(targetUserId, "User ID");
        if (uuidError) {
            setMembersState((prev) => ({ ...prev, error: uuidError }));
            return;
        }

        await runMemberTask(
            "Unable to add member. Please try again.",
            (adding) => ({ adding }),
            async () => {
                const addedMember = await organizationService.addMember(
                    selectedOrg.id,
                    {
                        userId: targetUserId,
                        role: membersState.newMemberRole,
                    },
                );
                setMembers((prev) => [...prev, addedMember]);
                setKnownUsers((prev) =>
                    prev.filter((user) => user.id !== addedMember.userId),
                );
                adjustOrgMemberCount(selectedOrg.id, 1);
                setMembersState((prev) => ({
                    ...prev,
                    memberUserId: "",
                    newMemberRole: DEFAULT_ORGANIZATION_MEMBER_ROLE,
                }));
                toast.success("Member added successfully.");
            },
        );
    }

    async function handleMemberRoleChange(userId: string, role: UserRole) {
        if (!selectedOrg) return;

        await runMemberTask(
            "Unable to update member role. Please try again.",
            (busy) => ({ busyMemberId: busy ? userId : null }),
            async () => {
                const updatedMember =
                    await organizationService.updateMemberRole(
                        selectedOrg.id,
                        userId,
                        { role },
                    );
                setMembers((prev) =>
                    prev.map((member) =>
                        member.userId === userId ? updatedMember : member,
                    ),
                );
                toast.success("Member role updated.");
            },
        );
    }

    async function handleRemoveMember(
        member: OrganizationMember,
    ): Promise<boolean> {
        if (!selectedOrg) {
            return false;
        }

        return runMemberTask(
            "Unable to remove member. Please try again.",
            (busy) => ({ busyMemberId: busy ? member.userId : null }),
            async () => {
                await organizationService.removeMember(
                    selectedOrg.id,
                    member.userId,
                );
                setMembers((prev) =>
                    prev.filter((item) => item.userId !== member.userId),
                );
                if (!member.user.status || member.user.status === "ACTIVE") {
                    setKnownUsers((prev) =>
                        prev.some((user) => user.id === member.user.id)
                            ? prev
                            : [...prev, member.user].sort((a, b) =>
                                  a.name.localeCompare(b.name),
                              ),
                    );
                }
                adjustOrgMemberCount(selectedOrg.id, -1);
                toast.success("Member removed.");
            },
        );
    }

    return {
        organizations,
        loading: listState.loading,
        pageError: listState.pageError,
        deletingOrgId: listState.deletingOrgId,
        loadOrganizations,
        handleDeleteOrganization,
        orgModal: {
            isOpen: orgModalState.isOpen,
            editingOrg: orgModalState.editingOrg,
            form: orgModalState.form,
            setForm: (
                updater:
                    | OrganizationFormState
                    | ((prev: OrganizationFormState) => OrganizationFormState),
            ) =>
                setOrgModalState((prev) => ({
                    ...prev,
                    form:
                        typeof updater === "function"
                            ? updater(prev.form)
                            : updater,
                })),
            error: orgModalState.error,
            saving: orgModalState.saving,
            open: openOrgModal,
            close: closeOrgModal,
            submit: handleSaveOrganization,
        },
        membersPanel: {
            selectedOrg,
            members,
            knownUsers,
            loading: membersState.loading,
            error: membersState.error,
            memberUserId: membersState.memberUserId,
            setMemberUserId: (memberUserId: string) =>
                setMembersState((prev) => ({ ...prev, memberUserId })),
            newMemberRole: membersState.newMemberRole,
            setNewMemberRole: (newMemberRole: UserRole) =>
                setMembersState((prev) => ({ ...prev, newMemberRole })),
            adding: membersState.adding,
            busyMemberId: membersState.busyMemberId,
            open: openMembersPanel,
            close: closeMembersPanel,
            addMember: handleAddMember,
            updateMemberRole: handleMemberRoleChange,
            removeMember: handleRemoveMember,
        },
    };
}
