"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { canManageProjectMembers } from "@/lib/permissions";
import { organizationService } from "@/services/organization/organization.service";
import { projectService } from "@/services/project/project.service";
import { useAuthStore } from "@/store/auth.store";
import { useProjectStore } from "@/store/project.store";
import type { OrganizationMemberUser } from "@/types/organization";
import type { Project } from "@/types/project";
import type { ProjectMember, ProjectRole } from "@/types/project-member";
import { getApiErrorMessage } from "@/utils/api-error";

/**
 * Manages project details data fetching, member permissions, and project/member mutations.
 */
export function useProjectDetails(projectId: string | undefined) {
    const user = useAuthStore((state) => state.user);

    const {
        selectedProject: project,
        setSelectedProject: setProject,
        members,
        setMembers,
    } = useProjectStore();

    const [detailsState, setDetailsState] = useState({
        availableUsers: [] as OrganizationMemberUser[],
        isOrgAdmin: false,
        loading: Boolean(projectId),
        error: "",
    });
    const [mutationState, setMutationState] = useState({
        archiving: false,
        busyMemberId: null as string | null,
    });

    useEffect(() => {
        if (!projectId) return;

        let active = true;
        const targetProjectId = projectId;

        async function fetchProjectDetails() {
            await Promise.resolve();
            if (!active) return;

            setDetailsState((prev) => ({ ...prev, loading: true, error: "" }));

            try {
                const [projectData, memberData] = await Promise.all([
                    projectService.getProject(targetProjectId),
                    projectService.getProjectMembers(targetProjectId),
                ]);

                if (!active) return;

                setProject(projectData);
                setMembers(memberData);

                const orgMembers = await organizationService
                    .getMembers(projectData.organizationId)
                    .catch(() => []);

                if (!active) return;

                const userIsOrgAdmin = orgMembers.some(
                    (orgMember) =>
                        orgMember.user.id === user?.id &&
                        orgMember.role === "ADMIN",
                );

                const availableUsers = canManageProjectMembers(
                    user?.role,
                    userIsOrgAdmin,
                    memberData,
                    user?.id,
                )
                    ? orgMembers
                          .filter(
                              (orgMember) =>
                                  !orgMember.user.status ||
                                  orgMember.user.status === "ACTIVE",
                          )
                          .map((orgMember) => orgMember.user)
                          .sort((a, b) => a.name.localeCompare(b.name))
                    : [];

                setDetailsState((prev) => ({
                    ...prev,
                    isOrgAdmin: userIsOrgAdmin,
                    availableUsers,
                }));
            } catch (err) {
                if (!active) return;
                setDetailsState((prev) => ({
                    ...prev,
                    error: getApiErrorMessage(err, "Failed to load project."),
                }));
            } finally {
                if (active) {
                    setDetailsState((prev) => ({ ...prev, loading: false }));
                }
            }
        }

        void fetchProjectDetails();

        return () => {
            active = false;
        };
    }, [projectId, setMembers, setProject, user?.id, user?.role]);

    const canManageMembers = useMemo(
        () =>
            canManageProjectMembers(
                user?.role,
                detailsState.isOrgAdmin,
                members,
                user?.id,
            ),
        [detailsState.isOrgAdmin, members, user],
    );

    const selectableUsers = useMemo(() => {
        const existingIds = new Set(members.map((member) => member.userId));
        return detailsState.availableUsers.filter(
            (u) => !existingIds.has(u.id),
        );
    }, [detailsState.availableUsers, members]);

    function handleProjectUpdated(updated: Project) {
        setProject((current) =>
            current ? { ...current, ...updated } : updated,
        );
    }

    function adjustMemberCount(delta: number) {
        setProject((current) =>
            current
                ? {
                      ...current,
                      _count: {
                          ...current._count,
                          members: Math.max(0, current._count.members + delta),
                      },
                  }
                : current,
        );
    }

    async function handleArchiveToggle(): Promise<boolean> {
        if (!project || !canManageMembers) return false;

        const isArchived = project.status === "ARCHIVED";
        setMutationState((prev) => ({ ...prev, archiving: true }));

        try {
            const updated = isArchived
                ? await projectService.unarchiveProject(project.id)
                : await projectService.archiveProject(project.id);

            handleProjectUpdated(updated);
            toast.success(
                isArchived
                    ? "Project unarchived successfully."
                    : "Project archived successfully.",
            );
            return true;
        } catch (err) {
            toast.error(
                getApiErrorMessage(
                    err,
                    isArchived
                        ? "Failed to unarchive project."
                        : "Failed to archive project.",
                ),
            );
            return false;
        } finally {
            setMutationState((prev) => ({ ...prev, archiving: false }));
        }
    }

    function handleMemberAdded(addedMember: ProjectMember) {
        setMembers((current) => [...current, addedMember]);
        adjustMemberCount(1);
    }

    async function handleMemberRoleChange(userId: string, role: ProjectRole) {
        if (!project || !canManageMembers) return;

        setMutationState((prev) => ({ ...prev, busyMemberId: userId }));

        try {
            const updatedMember = await projectService.updateProjectMemberRole(
                project.id,
                userId,
                { role },
            );

            setMembers((current) =>
                current.map((member) =>
                    member.userId === userId ? updatedMember : member,
                ),
            );
            toast.success("Member role updated.");
        } catch (err) {
            toast.error(
                getApiErrorMessage(err, "Failed to update member role."),
            );
        } finally {
            setMutationState((prev) => ({ ...prev, busyMemberId: null }));
        }
    }

    async function handleRemoveMember(
        memberToRemove: ProjectMember,
    ): Promise<boolean> {
        if (!project || !canManageMembers) return false;

        setMutationState((prev) => ({
            ...prev,
            busyMemberId: memberToRemove.userId,
        }));

        try {
            await projectService.removeProjectMember(
                project.id,
                memberToRemove.userId,
            );

            setMembers((current) =>
                current.filter(
                    (member) => member.userId !== memberToRemove.userId,
                ),
            );
            adjustMemberCount(-1);
            toast.success("Member removed from project.");
            return true;
        } catch (err) {
            toast.error(
                getApiErrorMessage(
                    err,
                    "Failed to remove member from project.",
                ),
            );
            return false;
        } finally {
            setMutationState((prev) => ({ ...prev, busyMemberId: null }));
        }
    }

    return {
        project,
        members,
        loading: detailsState.loading,
        archiving: mutationState.archiving,
        busyMemberId: mutationState.busyMemberId,
        error: detailsState.error,
        canManageMembers,
        selectableUsers,
        handleProjectUpdated,
        handleArchiveToggle,
        handleMemberAdded,
        handleMemberRoleChange,
        handleRemoveMember,
    };
}
