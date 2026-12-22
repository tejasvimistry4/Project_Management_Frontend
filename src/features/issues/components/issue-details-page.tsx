"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    History,
    MessageSquare,
    Pencil,
    ShieldAlert,
    Trash2,
    UserCheck,
    UserRound,
} from "lucide-react";

import Select from "@/components/forms/select";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import { LoadingState, NotFoundState } from "@/components/ui/empty-state";
import InfoItem from "@/components/ui/info-item";
import Modal from "@/components/ui/modal";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import {
    ISSUE_STATUS_OPTIONS,
    formatIssueLabel,
    getIssuePriorityStyle,
    getIssueSeverityStyle,
    getIssueStatusStyle,
} from "@/constants/issue";
import CommentsSection from "@/features/comment/components/comments-section";
import IssueHistoryList from "@/features/issues/components/issue-history-list";
import { IssueFormFields } from "@/features/issues/components/issues-page";
import { useIssueDetails } from "@/features/issues/hooks/use-issue-details";
import { formatDate, formatDateTime } from "@/utils/date";
import type { IssueStatus } from "@/types/issue";

export default function IssueDetailsPage({ issueId }: { issueId: string }) {
    const [commentCount, setCommentCount] = useState<number | null>(null);
    const {
        issue,
        history,
        detailsState,
        actionState,
        editModalState,
        updating,
        options,
        permissions,
        ...actions
    } = useIssueDetails(issueId);

    if (detailsState.loading) {
        return <LoadingState label="Loading issue..." />;
    }

    if (!issue) {
        return (
            <NotFoundState
                message={detailsState.error || "Issue could not be found."}
                backHref="/issues"
                backLabel="Back to issues"
            />
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <div>
                <Link
                    href="/issues"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
                >
                    <ArrowLeft size={16} />
                    Back to issues
                </Link>

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                {issue.title}
                            </h1>
                            <StatusBadge
                                label={formatIssueLabel(issue.status)}
                                styleClass={getIssueStatusStyle(issue.status)}
                            />
                            <StatusBadge
                                label={formatIssueLabel(issue.severity)}
                                styleClass={getIssueSeverityStyle(
                                    issue.severity,
                                )}
                            />
                            <StatusBadge
                                label={formatIssueLabel(issue.priority)}
                                styleClass={getIssuePriorityStyle(
                                    issue.priority,
                                )}
                            />
                        </div>
                        <Link
                            href={`/projects/${issue.project.id}`}
                            className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
                        >
                            {issue.project.name}
                        </Link>
                    </div>

                    {(permissions.canEdit || permissions.canDelete) && (
                        <div className="flex flex-wrap gap-2">
                            {permissions.canEdit && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={actions.openEditModal}
                                    leftIcon={<Pencil size={15} />}
                                >
                                    Edit
                                </Button>
                            )}
                            {permissions.canDelete && (
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() =>
                                        actions.setIsDeleteConfirmOpen(true)
                                    }
                                    leftIcon={<Trash2 size={15} />}
                                >
                                    Delete
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={editModalState.isOpen}
                isLoading={updating}
                onClose={actions.closeEditModal}
                title="Update issue"
                description="Update the issue details below."
            >
                <form
                    onSubmit={actions.handleUpdateIssue}
                    className="space-y-4"
                >
                    <Alert message={editModalState.error} />

                    <IssueFormFields
                        idPrefix="editIssue"
                        form={editModalState.form}
                        updateForm={actions.updateForm}
                        disabled={updating}
                        canAssign={permissions.canAssign}
                        assigneeOptions={options.modalAssignees}
                        assigneeDisabled={
                            updating || detailsState.membersLoading
                        }
                    />

                    <div className="flex justify-end gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={actions.closeEditModal}
                            disabled={updating}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={updating}>
                            Save changes
                        </Button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                open={actionState.isDeleteConfirmOpen}
                onClose={() => actions.setIsDeleteConfirmOpen(false)}
                onConfirm={actions.handleDeleteIssue}
                title="Delete issue"
                message={`Are you sure you want to delete "${issue.title}"?`}
                confirmText="Delete"
                loading={actionState.deleting}
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    icon={<MessageSquare size={18} />}
                    label="Comments"
                    value={commentCount ?? issue._count.comments}
                />
                <StatCard
                    icon={<History size={18} />}
                    label="History entries"
                    value={issue._count.histories}
                />
                {permissions.canUpdateStatus ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                        <Select
                            size="sm"
                            id="quickIssueStatus"
                            label="Status"
                            value={issue.status}
                            onChange={(event) =>
                                void actions.handleStatusChange(
                                    event.target.value as IssueStatus,
                                )
                            }
                            options={ISSUE_STATUS_OPTIONS}
                            disabled={updating}
                        />
                    </div>
                ) : (
                    <StatCard
                        icon={<ShieldAlert size={18} />}
                        label="Status"
                        value={formatIssueLabel(issue.status)}
                    />
                )}
                {permissions.canAssign ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                        <Select
                            size="sm"
                            id="quickIssueAssignee"
                            label="Assignee"
                            value={issue.assigneeId ?? ""}
                            onChange={(event) =>
                                void actions.handleAssignChange(
                                    event.target.value,
                                )
                            }
                            options={options.assignees}
                            disabled={updating || detailsState.membersLoading}
                        />
                    </div>
                ) : (
                    <StatCard
                        icon={<UserCheck size={18} />}
                        label="Assignee"
                        value={issue.assignee?.name ?? "Unassigned"}
                    />
                )}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Description
                    </h2>
                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {issue.description?.trim() ||
                            "No description provided."}
                    </p>
                </section>

                <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Details
                    </h2>

                    <div className="space-y-3">
                        <InfoItem
                            icon={<UserRound size={16} />}
                            label="Reporter"
                            value={issue.reporter.name}
                        />
                        <InfoItem
                            icon={<UserCheck size={16} />}
                            label="Assignee"
                            value={issue.assignee?.name ?? "Unassigned"}
                        />
                        <InfoItem
                            icon={<ShieldAlert size={16} />}
                            label="Severity / Priority"
                            value={`${formatIssueLabel(issue.severity)} / ${formatIssueLabel(issue.priority)}`}
                        />
                        <InfoItem
                            label="Reported"
                            value={formatDate(issue.createdAt)}
                        />
                        <InfoItem
                            label="Last updated"
                            value={formatDateTime(issue.updatedAt)}
                        />
                        {issue.resolvedAt && (
                            <InfoItem
                                label="Resolved"
                                value={formatDateTime(issue.resolvedAt)}
                            />
                        )}
                    </div>
                </aside>
            </div>

            <CommentsSection
                entityType="ISSUE"
                entityId={issue.id}
                onCountChange={setCommentCount}
            />

            <IssueHistoryList
                history={history}
                historyError={detailsState.historyError}
                memberNamesById={options.memberNamesById}
            />
        </div>
    );
}
