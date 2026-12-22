"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    Building2,
    Loader2,
    Plus,
    ShieldAlert,
    Trash2,
    UserPlus,
    Users,
} from "lucide-react";

import Input from "@/components/forms/input";
import SearchInput from "@/components/forms/search-input";
import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import Table, { TableTitleCell } from "@/components/tables/table";
import { buildCrudActionItems } from "@/components/tables/rowActions";
import ActionMenu from "@/components/ui/action-menu";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import ListToolbar from "@/components/ui/list-toolbar";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import { USER_ROLE_OPTIONS } from "@/constants/auth";
import { useDebounce } from "@/hooks/use-debounce";
import { useOrganizations } from "@/features/organizations/hooks/use-organizations";
import { useAuthStore } from "@/store/auth.store";
import type { UserRole } from "@/types/auth";
import type {
    Organization,
    OrganizationMember,
} from "@/types/organization";
import { formatDate } from "@/utils/date";
import { isAdmin as hasAdminRole } from "@/lib/permissions";
import { getInitials, pluralize } from "@/utils/string";

export default function OrganizationsPage() {
    const user = useAuthStore((state) => state.user);
    const isAdmin = hasAdminRole(user?.role);

    const {
        organizations,
        loading,
        pageError,
        deletingOrgId,
        loadOrganizations,
        handleDeleteOrganization,
        orgModal,
        membersPanel,
    } = useOrganizations(isAdmin);

    const [searchInput, setSearchInput] = useState("");
    const debouncedSearch = useDebounce(searchInput, 300);
    const [confirmAction, setConfirmAction] = useState<
        | { type: "deleteOrg"; org: Organization }
        | { type: "removeMember"; member: OrganizationMember }
        | null
    >(null);

    const filteredOrganizations = useMemo(() => {
        const query = debouncedSearch.trim().toLowerCase();
        if (!query) return organizations;

        return organizations.filter(
            (org) =>
                org.name.toLowerCase().includes(query) ||
                (org.description ?? "").toLowerCase().includes(query),
        );
    }, [organizations, debouncedSearch]);

    async function handleConfirmAction() {
        if (!confirmAction) return;

        const ok =
            confirmAction.type === "deleteOrg"
                ? await handleDeleteOrganization(confirmAction.org)
                : await membersPanel.removeMember(confirmAction.member);

        if (ok) {
            setConfirmAction(null);
        }
    }

    if (user && !isAdmin) {
        return (
            <div className="mx-auto max-w-md rounded-xl border border-amber-200 bg-white p-6 text-center shadow-sm sm:p-8">
                <ShieldAlert className="mx-auto text-amber-600" size={36} />
                <h1 className="mt-4 text-lg font-semibold text-slate-900">
                    Admin access required
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                    Only administrators can create or manage organizations.
                </p>
                <Link
                    href="/dashboard"
                    className="mt-5 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                    Back to overview
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Organizations"
                description="Manage workspaces and member access."
                actions={
                    <Button
                        onClick={() => orgModal.open()}
                        leftIcon={<Plus size={17} />}
                        className="w-full sm:w-auto"
                    >
                        New organization
                    </Button>
                }
            />

            <Alert message={pageError} />

            <Modal
                isOpen={orgModal.isOpen}
                isLoading={orgModal.saving}
                onClose={orgModal.close}
                title={
                    orgModal.editingOrg
                        ? "Edit organization"
                        : "Create organization"
                }
                description={
                    orgModal.editingOrg
                        ? "Update the organization name or description."
                        : "Enter the details for the new organization."
                }
                size="md"
            >
                <form onSubmit={orgModal.submit} className="space-y-4">
                    <Alert message={orgModal.error} />

                    <Input
                        id="orgName"
                        label="Organization name"
                        value={orgModal.form.name}
                        onChange={(event) =>
                            orgModal.setForm((current) => ({
                                ...current,
                                name: event.target.value,
                            }))
                        }
                        required
                        minLength={2}
                        maxLength={150}
                        placeholder="e.g. Acme Corp"
                    />

                    <Textarea
                        id="orgDescription"
                        label="Description"
                        rows={3}
                        maxLength={1000}
                        value={orgModal.form.description}
                        onChange={(event) =>
                            orgModal.setForm((current) => ({
                                ...current,
                                description: event.target.value,
                            }))
                        }
                        placeholder="Engineering workspace"
                    />

                    <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                        <Button
                            variant="outline"
                            onClick={orgModal.close}
                            disabled={orgModal.saving}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            loading={orgModal.saving}
                            loadingText="Saving..."
                            className="w-full sm:w-auto"
                        >
                            {orgModal.editingOrg
                                ? "Save changes"
                                : "Create organization"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <FilterBar>
                <SearchInput
                    value={searchInput}
                    onChange={setSearchInput}
                    placeholder="Search organizations..."
                    aria-label="Search organizations"
                />
            </FilterBar>

            <ListToolbar
                summary={
                    loading
                        ? "Loading organizations..."
                        : `${filteredOrganizations.length} ${pluralize(filteredOrganizations.length, "organization")}`
                }
                loading={loading}
                onRefresh={() => void loadOrganizations()}
            />

            <Table
                data={filteredOrganizations}
                getRowKey={(org) => org.id}
                loading={loading}
                columns={[
                    {
                        key: "organization",
                        header: "Organization",
                        render: (org) => (
                            <TableTitleCell
                                title={org.name}
                                description={org.description}
                            />
                        ),
                    },
                    {
                        key: "created",
                        header: "Created",
                        nowrap: true,
                        cellClassName: "text-xs text-slate-500",
                        render: (org) => formatDate(org.createdAt),
                    },
                    {
                        key: "members",
                        header: "Members",
                        numeric: true,
                        render: (org) => org._count.members,
                    },
                    {
                        key: "projects",
                        header: "Projects",
                        numeric: true,
                        render: (org) => org._count.projects,
                    },
                    {
                        key: "team",
                        header: "Team",
                        align: "center",
                        render: (org) => (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => membersPanel.open(org)}
                                leftIcon={<Users size={14} />}
                            >
                                Manage members
                            </Button>
                        ),
                    },
                    {
                        key: "actions",
                        header: "Actions",
                        align: "right",
                        render: (org) => (
                            <ActionMenu
                                ariaLabel={`Actions for ${org.name}`}
                                disabled={deletingOrgId === org.id}
                                items={buildCrudActionItems({
                                    canEdit: true,
                                    canDelete: true,
                                    onEdit: () => orgModal.open(org),
                                    onDelete: () =>
                                        setConfirmAction({
                                            type: "deleteOrg",
                                            org,
                                        }),
                                    disabled: deletingOrgId === org.id,
                                })}
                            />
                        ),
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={<Building2 size={32} />}
                        title={
                            debouncedSearch.trim()
                                ? "No matching organizations"
                                : "No organizations yet"
                        }
                        description={
                            debouncedSearch.trim()
                                ? "Try adjusting your search query."
                                : "Create your first organization to start adding projects."
                        }
                    />
                }
            />

            <Modal
                isOpen={Boolean(membersPanel.selectedOrg)}
                onClose={membersPanel.close}
                title={
                    membersPanel.selectedOrg
                        ? `Members — ${membersPanel.selectedOrg.name}`
                        : "Members"
                }
                description="Add members, update roles, or remove access."
                size="lg"
                footer={
                    <Button
                        variant="outline"
                        onClick={membersPanel.close}
                        className="w-full sm:w-auto"
                    >
                        Done
                    </Button>
                }
            >
                <div className="space-y-6">
                    <Alert message={membersPanel.error} />

                    <form
                        onSubmit={membersPanel.addMember}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Add member
                            </h3>
                            <span className="text-xs text-slate-400">
                                {membersPanel.knownUsers.length}{" "}
                                {pluralize(
                                    membersPanel.knownUsers.length,
                                    "user",
                                )}{" "}
                                available
                            </span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end">
                            {membersPanel.knownUsers.length > 0 ? (
                                <Select
                                    label="User"
                                    value={membersPanel.memberUserId}
                                    onChange={(event) =>
                                        membersPanel.setMemberUserId(
                                            event.target.value,
                                        )
                                    }
                                    disabled={
                                        membersPanel.loading ||
                                        membersPanel.adding
                                    }
                                    required
                                >
                                    <option value="">Select user...</option>
                                    {membersPanel.knownUsers.map(
                                        (knownUser) => (
                                            <option
                                                key={knownUser.id}
                                                value={knownUser.id}
                                            >
                                                {knownUser.name}
                                            </option>
                                        ),
                                    )}
                                </Select>
                            ) : (
                                <Input
                                    label="User ID"
                                    value={membersPanel.memberUserId}
                                    onChange={(event) =>
                                        membersPanel.setMemberUserId(
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Paste user UUID"
                                    disabled={
                                        membersPanel.loading ||
                                        membersPanel.adding
                                    }
                                    required
                                />
                            )}

                            <Select
                                label="Role"
                                value={membersPanel.newMemberRole}
                                onChange={(event) =>
                                    membersPanel.setNewMemberRole(
                                        event.target.value as UserRole,
                                    )
                                }
                                disabled={
                                    membersPanel.loading || membersPanel.adding
                                }
                                options={USER_ROLE_OPTIONS}
                            />

                            <Button
                                type="submit"
                                size="md"
                                loading={membersPanel.adding}
                                loadingText="Adding..."
                                disabled={membersPanel.loading}
                                leftIcon={<UserPlus size={16} />}
                                className="h-[42px] w-full sm:w-auto"
                            >
                                Add
                            </Button>
                        </div>
                    </form>

                    <div>
                        <div className="mb-2.5 flex items-center justify-between">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Current members
                            </h3>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600">
                                {membersPanel.members.length}
                            </span>
                        </div>

                        {membersPanel.loading ? (
                            <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-50/40 py-10">
                                <Loader2
                                    size={24}
                                    className="animate-spin text-indigo-600"
                                />
                            </div>
                        ) : membersPanel.members.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 py-10 text-center">
                                <Users
                                    size={24}
                                    className="mx-auto text-slate-400"
                                />
                                <p className="mt-2 text-sm text-slate-500">
                                    No members in this organization yet.
                                </p>
                            </div>
                        ) : (
                            <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                                {membersPanel.members.map((member) => (
                                    <div
                                        key={member.userId}
                                        className="flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80">
                                                {getInitials(member.user.name)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-slate-900">
                                                    {member.user.name}
                                                </p>
                                                <p className="truncate text-xs text-slate-500">
                                                    {member.user.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 sm:shrink-0">
                                            <Select
                                                size="sm"
                                                aria-label={`Role for ${member.user.name}`}
                                                value={member.role}
                                                disabled={
                                                    membersPanel.busyMemberId ===
                                                    member.userId
                                                }
                                                onChange={(event) =>
                                                    void membersPanel.updateMemberRole(
                                                        member.userId,
                                                        event.target
                                                            .value as UserRole,
                                                    )
                                                }
                                                containerClassName="flex-1 sm:w-44 sm:flex-initial"
                                                className="text-xs"
                                                options={USER_ROLE_OPTIONS}
                                            />

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                disabled={
                                                    membersPanel.busyMemberId ===
                                                    member.userId
                                                }
                                                onClick={() =>
                                                    setConfirmAction({
                                                        type: "removeMember",
                                                        member,
                                                    })
                                                }
                                                title={`Remove ${member.user.name}`}
                                                aria-label={`Remove ${member.user.name}`}
                                                className="shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                            >
                                                <Trash2 size={15} />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </Modal>

            <ConfirmModal
                open={Boolean(confirmAction)}
                onClose={() => {
                    if (!deletingOrgId && !membersPanel.busyMemberId) {
                        setConfirmAction(null);
                    }
                }}
                onConfirm={handleConfirmAction}
                loading={
                    confirmAction?.type === "deleteOrg"
                        ? deletingOrgId === confirmAction.org.id
                        : confirmAction?.type === "removeMember"
                            ? membersPanel.busyMemberId ===
                            confirmAction.member.userId
                            : false
                }
                title={
                    confirmAction?.type === "deleteOrg"
                        ? "Delete organization"
                        : "Remove member"
                }
                message={
                    confirmAction?.type === "deleteOrg"
                        ? `Are you sure you want to delete "${confirmAction.org.name}"? This action cannot be undone.`
                        : confirmAction && membersPanel.selectedOrg
                            ? `Are you sure you want to remove ${confirmAction.member.user.name} from "${membersPanel.selectedOrg.name}"?`
                            : ""
                }
                confirmText={
                    confirmAction?.type === "deleteOrg" ? "Delete" : "Remove"
                }
            />
        </div>
    );
}
