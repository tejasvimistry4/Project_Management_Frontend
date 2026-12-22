"use client";

import {
    Bug,
    CalendarDays,
    Plus,
    UserRound,
} from "lucide-react";

import Input from "@/components/forms/input";
import SearchInput from "@/components/forms/search-input";
import Select, { type SelectOption } from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import Table, { TableTitleCell } from "@/components/tables/table";
import RowActions, {
    buildCrudActionItems,
} from "@/components/tables/rowActions";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import ListToolbar from "@/components/ui/list-toolbar";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/ui/status-badge";
import {
    ISSUE_PRIORITY_OPTIONS,
    ISSUE_SEVERITY_OPTIONS,
    ISSUE_STATUS_OPTIONS,
    formatIssueLabel,
    getIssuePriorityStyle,
    getIssueSeverityStyle,
    getIssueStatusStyle,
} from "@/constants/issue";
import { useIssues } from "@/features/issues/hooks/use-issues";
import { formatDate } from "@/utils/date";
import type {
    IssueFormState,
    IssuePriority,
    IssueSeverity,
    IssueStatus,
} from "@/types/issue";

interface IssueFormFieldsProps {
    idPrefix?: string;
    form: IssueFormState;
    updateForm: <K extends keyof IssueFormState>(
        field: K,
        value: IssueFormState[K],
    ) => void;
    disabled?: boolean;
    canAssign: boolean;
    assigneeOptions: readonly SelectOption[];
    assigneeDisabled?: boolean;
    projectOptions?: readonly SelectOption[];
    projectDisabled?: boolean;
    projectRequired?: boolean;
    titlePlaceholder?: string;
    descriptionPlaceholder?: string;
}

export function IssueFormFields({
    idPrefix = "issue",
    form,
    updateForm,
    disabled = false,
    canAssign,
    assigneeOptions,
    assigneeDisabled = disabled,
    projectOptions,
    projectDisabled = disabled,
    projectRequired = false,
    titlePlaceholder,
    descriptionPlaceholder,
}: IssueFormFieldsProps) {
    const titleField = (
        <Input
            id={`${idPrefix}Title`}
            label="Title"
            value={form.title}
            onChange={(event) => updateForm("title", event.target.value)}
            placeholder={titlePlaceholder}
            required
            minLength={2}
            maxLength={200}
            disabled={disabled}
        />
    );

    return (
        <>
            {projectOptions ? (
                <div className="grid gap-4 md:grid-cols-2">
                    <Select
                        id={`${idPrefix}ProjectId`}
                        label="Project"
                        value={form.projectId}
                        onChange={(event) =>
                            updateForm("projectId", event.target.value)
                        }
                        required={projectRequired}
                        disabled={projectDisabled}
                        options={[
                            { value: "", label: "Select project" },
                            ...projectOptions,
                        ]}
                    />

                    {titleField}
                </div>
            ) : (
                titleField
            )}

            <div className="grid gap-4 md:grid-cols-3">
                <Select
                    id={`${idPrefix}Severity`}
                    label="Severity"
                    value={form.severity}
                    onChange={(event) =>
                        updateForm(
                            "severity",
                            event.target.value as IssueSeverity,
                        )
                    }
                    options={ISSUE_SEVERITY_OPTIONS}
                    disabled={disabled}
                />

                <Select
                    id={`${idPrefix}Priority`}
                    label="Priority"
                    value={form.priority}
                    onChange={(event) =>
                        updateForm(
                            "priority",
                            event.target.value as IssuePriority,
                        )
                    }
                    options={ISSUE_PRIORITY_OPTIONS}
                    disabled={disabled}
                />

                <Select
                    id={`${idPrefix}Status`}
                    label="Status"
                    value={form.status}
                    onChange={(event) =>
                        updateForm("status", event.target.value as IssueStatus)
                    }
                    options={ISSUE_STATUS_OPTIONS}
                    disabled={disabled}
                />
            </div>

            {canAssign && (
                <Select
                    id={`${idPrefix}AssigneeId`}
                    label="Assignee"
                    value={form.assigneeId}
                    onChange={(event) =>
                        updateForm("assigneeId", event.target.value)
                    }
                    disabled={assigneeDisabled}
                    options={assigneeOptions}
                />
            )}

            <Textarea
                id={`${idPrefix}Description`}
                label="Description"
                value={form.description}
                onChange={(event) =>
                    updateForm("description", event.target.value)
                }
                placeholder={descriptionPlaceholder}
                rows={4}
                maxLength={5000}
                disabled={disabled}
            />
        </>
    );
}

export default function IssuesPage() {
    const {
        issues,
        meta,
        summaryText,
        dataState,
        queryState,
        actionState,
        modalState,
        options,
        permissions,
        ...actions
    } = useIssues();

    const isDeletingSelected = Boolean(
        actionState.confirmDeleteIssue &&
            actionState.busyIssueIds[actionState.confirmDeleteIssue.id],
    );

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Issues"
                description="Track, triage, and resolve bugs and issues across your projects."
                actions={
                    permissions.canCreateAnyIssue ? (
                        <Button
                            onClick={actions.openCreateModal}
                            leftIcon={<Plus size={18} />}
                        >
                            Report issue
                        </Button>
                    ) : undefined
                }
            />

            <Alert message={dataState.error} />

            <Modal
                isOpen={modalState.isOpen}
                isLoading={modalState.saving}
                onClose={actions.closeIssueModal}
                title={modalState.editingIssue ? "Update issue" : "Report issue"}
                description={
                    modalState.editingIssue
                        ? "Update the issue details below."
                        : "Choose a project and describe the issue."
                }
            >
                <form
                    onSubmit={actions.handleSubmitIssue}
                    className="space-y-4"
                >
                    <Alert message={modalState.error} />

                    <IssueFormFields
                        form={modalState.form}
                        updateForm={actions.updateForm}
                        disabled={modalState.saving}
                        canAssign={permissions.canAssignInModal}
                        assigneeOptions={options.assignees}
                        assigneeDisabled={
                            modalState.saving ||
                            dataState.membersLoading ||
                            !modalState.form.projectId
                        }
                        projectOptions={options.projects}
                        projectDisabled={
                            modalState.saving ||
                            dataState.projectsLoading ||
                            Boolean(modalState.editingIssue)
                        }
                        projectRequired={!modalState.editingIssue}
                        titlePlaceholder="Login page throws 500 on expired token"
                        descriptionPlaceholder="Steps to reproduce, expected vs actual behavior..."
                    />

                    <div className="flex justify-end gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeIssueModal}
                            disabled={modalState.saving}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={modalState.saving}>
                            {modalState.editingIssue
                                ? "Save changes"
                                : "Create issue"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                open={Boolean(actionState.confirmDeleteIssue)}
                onClose={() => actions.setConfirmDeleteIssue(null)}
                onConfirm={actions.handleConfirmDeleteIssue}
                title="Delete issue"
                message={
                    actionState.confirmDeleteIssue
                        ? `Are you sure you want to delete "${actionState.confirmDeleteIssue.title}"?`
                        : ""
                }
                confirmText="Delete"
                loading={isDeletingSelected}
            />

            <FilterBar>
                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
                    <SearchInput
                        value={queryState.search}
                        onChange={(value) => actions.setFilter("search", value)}
                        placeholder="Search issues..."
                        aria-label="Search issues"
                    />

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
                        {[
                            {
                                key: "statusFilter" as const,
                                value: queryState.statusFilter,
                                options: options.statuses,
                                label: "Filter by status",
                            },
                            {
                                key: "severityFilter" as const,
                                value: queryState.severityFilter,
                                options: options.severities,
                                label: "Filter by severity",
                            },
                            {
                                key: "priorityFilter" as const,
                                value: queryState.priorityFilter,
                                options: options.priorities,
                                label: "Filter by priority",
                            },
                        ].map((item) => (
                            <Select
                                key={item.key}
                                size="sm"
                                value={item.value}
                                onChange={(event) =>
                                    actions.setFilter(
                                        item.key,
                                        event.target.value,
                                    )
                                }
                                options={item.options}
                                aria-label={item.label}
                                containerClassName="lg:w-40"
                            />
                        ))}
                    </div>
                </div>
            </FilterBar>

            <ListToolbar
                summary={summaryText}
                onRefresh={actions.refreshIssues}
                loading={dataState.loading}
            />

            <Table
                data={issues}
                getRowKey={(issue) => issue.id}
                loading={dataState.loading}
                columns={[
                    {
                        key: "issue",
                        header: "Issue",
                        render: (issue) => (
                            <TableTitleCell
                                title={issue.title}
                                description={`${issue.project.name} · Reported by ${issue.reporter.name}`}
                                href={`/issues/${issue.id}`}
                            />
                        ),
                    },
                    {
                        key: "status",
                        header: "Status",
                        render: (issue) => {
                            const isBusy = Boolean(
                                actionState.busyIssueIds[issue.id],
                            );
                            const perms =
                                permissions.getIssuePermissions(issue);
                            return perms.canUpdateStatus ? (
                                <Select
                                    size="sm"
                                    value={issue.status}
                                    onChange={(event) =>
                                        void actions.handleStatusChange(
                                            issue,
                                            event.target.value as IssueStatus,
                                        )
                                    }
                                    options={ISSUE_STATUS_OPTIONS}
                                    disabled={isBusy}
                                    aria-label={`Change status for ${issue.title}`}
                                    containerClassName="w-36"
                                />
                            ) : (
                                <StatusBadge
                                    label={formatIssueLabel(issue.status)}
                                    styleClass={getIssueStatusStyle(
                                        issue.status,
                                    )}
                                    size="sm"
                                />
                            );
                        },
                    },
                    {
                        key: "severity",
                        header: "Severity",
                        render: (issue) => (
                            <StatusBadge
                                label={formatIssueLabel(issue.severity)}
                                styleClass={getIssueSeverityStyle(
                                    issue.severity,
                                )}
                                size="sm"
                            />
                        ),
                    },
                    {
                        key: "priority",
                        header: "Priority",
                        render: (issue) => (
                            <StatusBadge
                                label={formatIssueLabel(issue.priority)}
                                styleClass={getIssuePriorityStyle(
                                    issue.priority,
                                )}
                                size="sm"
                            />
                        ),
                    },
                    {
                        key: "assignee",
                        header: "Assignee",
                        render: (issue) => (
                            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                                <UserRound
                                    size={14}
                                    className="text-slate-400"
                                />
                                {issue.assignee?.name ?? "Unassigned"}
                            </span>
                        ),
                    },
                    {
                        key: "reported",
                        header: "Reported",
                        render: (issue) => (
                            <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                                <CalendarDays
                                    size={14}
                                    className="text-slate-400"
                                />
                                {formatDate(issue.createdAt)}
                            </span>
                        ),
                    },
                    {
                        key: "actions",
                        header: "Actions",
                        align: "right",
                        render: (issue) => {
                            const isBusy = Boolean(
                                actionState.busyIssueIds[issue.id],
                            );
                            const perms =
                                permissions.getIssuePermissions(issue);
                            const actionItems = buildCrudActionItems({
                                canEdit: perms.canEdit,
                                canDelete: perms.canDelete,
                                onEdit: () => actions.openEditModal(issue),
                                onDelete: () =>
                                    actions.setConfirmDeleteIssue(issue),
                                disabled: isBusy,
                            });
                            return (
                                <RowActions
                                    viewHref={`/issues/${issue.id}`}
                                    itemName={issue.title}
                                    items={actionItems}
                                    disabled={isBusy}
                                />
                            );
                        },
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={<Bug size={28} />}
                        title="No issues found"
                        description={
                            permissions.canCreateAnyIssue
                                ? "Try adjusting your filters or report a new issue."
                                : "No issues match your current filters."
                        }
                        action={
                            permissions.canCreateAnyIssue ? (
                                <Button
                                    onClick={actions.openCreateModal}
                                    leftIcon={<Plus size={16} />}
                                >
                                    Report issue
                                </Button>
                            ) : undefined
                        }
                    />
                }
            />

            <Pagination
                meta={meta}
                page={queryState.page}
                loading={dataState.loading}
                onPageChange={actions.setPage}
            />
        </div>
    );
}
