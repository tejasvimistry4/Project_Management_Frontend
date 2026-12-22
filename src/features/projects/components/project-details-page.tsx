"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Archive,
    CalendarDays,
    CheckCircle2,
    CircleAlert,
    FolderKanban,
    Pencil,
    Trash2,
    UserPlus,
    Users,
} from "lucide-react";

import Select from "@/components/forms/select";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import { LoadingState, NotFoundState } from "@/components/ui/empty-state";
import InfoItem from "@/components/ui/info-item";
import Modal from "@/components/ui/modal";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    PROJECT_ROLE_OPTIONS,
    PROJECT_STATUS_LABELS,
    PROJECT_STATUS_STYLES,
} from "@/constants/project";
import AddProjectMemberForm from "@/features/projects/components/add-project-member-form";
import EditProjectForm from "@/features/projects/components/edit-project-form";
import { useProjectDetails } from "@/features/projects/hooks/use-project-details";
import type {
    ProjectMember,
    ProjectRole,
} from "@/types/project-member";
import { formatDate } from "@/utils/date";
import { getInitials } from "@/utils/string";

export default function ProjectDetailsPage({
    projectId,
}: {
    projectId: string;
}) {
    const {
        project,
        members,
        loading,
        archiving,
        busyMemberId,
        error,
        canManageMembers,
        selectableUsers,
        handleProjectUpdated,
        handleArchiveToggle,
        handleMemberAdded,
        handleMemberRoleChange,
        handleRemoveMember,
    } = useProjectDetails(projectId);

    const [uiState, setUiState] = useState({
        isArchiveConfirmOpen: false,
        isEditModalOpen: false,
        savingProject: false,
        isAddMemberModalOpen: false,
        addingMember: false,
        memberToRemove: null as ProjectMember | null,
    });

    async function confirmArchiveToggle() {
        const ok = await handleArchiveToggle();
        if (ok) {
            setUiState((prev) => ({ ...prev, isArchiveConfirmOpen: false }));
        }
    }

    async function confirmRemoveMember() {
        if (!uiState.memberToRemove) return;
        const ok = await handleRemoveMember(uiState.memberToRemove);
        if (ok) {
            setUiState((prev) => ({ ...prev, memberToRemove: null }));
        }
    }

    if (loading) {
        return <LoadingState label="Loading project..." />;
    }

    if (!project) {
        return (
            <NotFoundState
                message={error || "Project could not be found."}
                backHref="/projects"
                backLabel="Back to projects"
            />
        );
    }

    const isArchived = project.status === "ARCHIVED";

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <div>
                <Link
                    href="/projects"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
                >
                    <ArrowLeft size={16} />
                    Back to projects
                </Link>

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                {project.name}
                            </h1>

                            <StatusBadge
                                label={PROJECT_STATUS_LABELS[project.status]}
                                styleClass={PROJECT_STATUS_STYLES[project.status]}
                            />
                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                            {project.organization.name}
                        </p>
                    </div>

                    {canManageMembers && (
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                leftIcon={<Pencil size={16} />}
                                onClick={() =>
                                    setUiState((prev) => ({
                                        ...prev,
                                        isEditModalOpen: true,
                                    }))
                                }
                            >
                                Edit project
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                loading={archiving}
                                leftIcon={<Archive size={16} />}
                                onClick={() =>
                                    setUiState((prev) => ({
                                        ...prev,
                                        isArchiveConfirmOpen: true,
                                    }))
                                }
                            >
                                {isArchived ? "Unarchive" : "Archive"}
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={<Users size={20} />}
                    label="Members"
                    value={project._count.members}
                />
                <StatCard
                    icon={<FolderKanban size={20} />}
                    label="Tasks"
                    value={project._count.tasks}
                />
                <StatCard
                    icon={<CircleAlert size={20} />}
                    label="Issues"
                    value={project._count.issues}
                />
                <StatCard
                    icon={<CheckCircle2 size={20} />}
                    label="Milestones"
                    value={project._count.milestones}
                />
            </section>

            <section className="grid gap-6 xl:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Project overview
                    </h2>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {project.description || "No project description provided."}
                    </p>

                    <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                        <InfoItem
                            icon={<CalendarDays size={17} />}
                            label="Start date"
                            value={formatDate(project.startDate)}
                        />
                        <InfoItem
                            icon={<CalendarDays size={17} />}
                            label="End date"
                            value={formatDate(project.endDate)}
                        />
                        <InfoItem
                            icon={<Users size={17} />}
                            label="Created by"
                            value={project.createdBy.name}
                        />
                        <InfoItem
                            icon={<FolderKanban size={17} />}
                            label="Organization"
                            value={project.organization.name}
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Project information
                    </h2>

                    <div className="mt-5 space-y-4">
                        <InfoItem label="Created" value={formatDate(project.createdAt)} />
                        <InfoItem
                            label="Last updated"
                            value={formatDate(project.updatedAt)}
                        />
                        <InfoItem
                            label="Archived"
                            value={formatDate(project.archivedAt)}
                        />
                        <InfoItem label="Project ID" value={project.id} />
                    </div>
                </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                    <div>
                        <h2 className="font-semibold text-slate-900">Project members</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            People assigned to this project
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                            {members.length}
                        </span>

                        {canManageMembers && (
                            <Button
                                type="button"
                                size="sm"
                                leftIcon={<UserPlus size={16} />}
                                onClick={() =>
                                    setUiState((prev) => ({
                                        ...prev,
                                        isAddMemberModalOpen: true,
                                    }))
                                }
                            >
                                Add member
                            </Button>
                        )}
                    </div>
                </div>

                {members.length === 0 ? (
                    <p className="p-6 text-center text-sm text-slate-500">
                        No project members found.
                    </p>
                ) : (
                    <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                        {members.map((member) => (
                            <div
                                key={member.userId}
                                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                                        {getInitials(member.user.name)}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-slate-900">
                                            {member.user.name}
                                        </p>
                                        <p className="truncate text-sm text-slate-500">
                                            {member.user.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 sm:shrink-0">
                                    {canManageMembers ? (
                                        <>
                                            <Select
                                                size="sm"
                                                aria-label={`Role for ${member.user.name}`}
                                                value={member.projectRole}
                                                disabled={
                                                    busyMemberId ===
                                                    member.userId
                                                }
                                                onChange={(event) =>
                                                    void handleMemberRoleChange(
                                                        member.userId,
                                                        event.target
                                                            .value as ProjectRole,
                                                    )
                                                }
                                                containerClassName="w-44"
                                                className="text-xs"
                                                options={PROJECT_ROLE_OPTIONS}
                                            />
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                disabled={
                                                    busyMemberId ===
                                                    member.userId
                                                }
                                                onClick={() =>
                                                    setUiState((prev) => ({
                                                        ...prev,
                                                        memberToRemove: member,
                                                    }))
                                                }
                                                title={`Remove ${member.user.name}`}
                                                aria-label={`Remove ${member.user.name}`}
                                                className="shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                            >
                                                <Trash2 size={15} />
                                            </Button>
                                        </>
                                    ) : (
                                        <div className="text-right">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                                {member.projectRole.replaceAll(
                                                    "_",
                                                    " ",
                                                )}
                                            </span>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Joined{" "}
                                                {formatDate(member.joinedAt)}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <Modal
                isOpen={canManageMembers && uiState.isEditModalOpen}
                isLoading={uiState.savingProject}
                onClose={() => {
                    if (!uiState.savingProject) {
                        setUiState((prev) => ({
                            ...prev,
                            isEditModalOpen: false,
                        }));
                    }
                }}
                title="Edit project"
                description="Update the project details below."
                size="lg"
            >
                {canManageMembers && uiState.isEditModalOpen && (
                    <EditProjectForm
                        key={project.id}
                        project={project}
                        saving={uiState.savingProject}
                        setSaving={(savingProject) =>
                            setUiState((prev) => ({ ...prev, savingProject }))
                        }
                        onClose={() =>
                            setUiState((prev) => ({
                                ...prev,
                                isEditModalOpen: false,
                            }))
                        }
                        onUpdated={handleProjectUpdated}
                    />
                )}
            </Modal>

            <Modal
                isOpen={canManageMembers && uiState.isAddMemberModalOpen}
                isLoading={uiState.addingMember}
                onClose={() => {
                    if (!uiState.addingMember) {
                        setUiState((prev) => ({
                            ...prev,
                            isAddMemberModalOpen: false,
                        }));
                    }
                }}
                title="Add project member"
                description={`Select a member from ${project.organization.name} to add to this project.`}
                size="md"
            >
                {canManageMembers && uiState.isAddMemberModalOpen && (
                    <AddProjectMemberForm
                        projectId={project.id}
                        selectableUsers={selectableUsers}
                        adding={uiState.addingMember}
                        setAdding={(addingMember) =>
                            setUiState((prev) => ({ ...prev, addingMember }))
                        }
                        onClose={() =>
                            setUiState((prev) => ({
                                ...prev,
                                isAddMemberModalOpen: false,
                            }))
                        }
                        onAdded={handleMemberAdded}
                    />
                )}
            </Modal>

            <ConfirmModal
                open={uiState.isArchiveConfirmOpen}
                onClose={() => {
                    if (!archiving) {
                        setUiState((prev) => ({
                            ...prev,
                            isArchiveConfirmOpen: false,
                        }));
                    }
                }}
                onConfirm={confirmArchiveToggle}
                loading={archiving}
                variant="primary"
                title={isArchived ? "Unarchive project" : "Archive project"}
                message={
                    isArchived
                        ? `Are you sure you want to unarchive "${project.name}"?`
                        : `Are you sure you want to archive "${project.name}"?`
                }
                confirmText={isArchived ? "Unarchive" : "Archive"}
            />

            <ConfirmModal
                open={Boolean(uiState.memberToRemove)}
                onClose={() => {
                    if (busyMemberId !== uiState.memberToRemove?.userId) {
                        setUiState((prev) => ({
                            ...prev,
                            memberToRemove: null,
                        }));
                    }
                }}
                onConfirm={confirmRemoveMember}
                loading={Boolean(
                    uiState.memberToRemove &&
                    busyMemberId === uiState.memberToRemove.userId,
                )}
                title="Remove project member"
                message={
                    uiState.memberToRemove
                        ? `Are you sure you want to remove ${uiState.memberToRemove.user.name} from "${project.name}"?`
                        : ""
                }
                confirmText="Remove"
            />
        </div>
    );
}