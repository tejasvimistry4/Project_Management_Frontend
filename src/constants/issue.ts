import {
    ISSUE_PRIORITIES,
    ISSUE_SEVERITIES,
    ISSUE_STATUSES,
    type CreateIssueRequest,
    type Issue,
    type IssueFormState,
    type IssuePriority,
    type IssueSeverity,
    type IssueStatus,
    type UpdateIssueRequest,
} from "@/types/issue";
import { validateLength, validateRequired } from "@/utils/validation";

export const INITIAL_ISSUE_FORM: IssueFormState = {
    projectId: "",
    title: "",
    description: "",
    severity: "MEDIUM",
    priority: "MEDIUM",
    status: "OPEN",
    assigneeId: "",
};

export function issueToFormState(issue: Issue): IssueFormState {
    return {
        projectId: issue.projectId,
        title: issue.title,
        description: issue.description ?? "",
        severity: issue.severity,
        priority: issue.priority,
        status: issue.status,
        assigneeId: issue.assigneeId ?? "",
    };
}

export function buildCreateIssuePayload(
    form: IssueFormState,
): CreateIssueRequest {
    return {
        projectId: form.projectId,
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        severity: form.severity,
        priority: form.priority,
        status: form.status,
        assigneeId: form.assigneeId || undefined,
    };
}

export function buildUpdateIssuePayload(
    form: IssueFormState,
): UpdateIssueRequest {
    return {
        title: form.title.trim(),
        description: form.description.trim(),
        severity: form.severity,
        priority: form.priority,
        status: form.status,
        assigneeId: form.assigneeId || null,
    };
}

export function validateIssueForm(
    form: IssueFormState,
    requireProjectId = false,
): string | undefined {
    return (
        (requireProjectId && !form.projectId
            ? "Please select a project."
            : undefined) ??
        validateRequired(form.title, "Issue title") ??
        validateLength(form.title, "Issue title", { min: 2, max: 200 }) ??
        validateLength(form.description, "Description", { max: 5000 })
    );
}

const ISSUE_STATUS_LABELS: Record<IssueStatus, string> = {
    OPEN: "Open",
    IN_PROGRESS: "In progress",
    IN_REVIEW: "In review",
    RESOLVED: "Resolved",
    CLOSED: "Closed",
    REOPENED: "Reopened",
};

const ISSUE_SEVERITY_LABELS: Record<IssueSeverity, string> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    CRITICAL: "Critical",
};

const ISSUE_PRIORITY_LABELS: Record<IssuePriority, string> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Urgent",
};

const ISSUE_STATUS_STYLES: Record<IssueStatus, string> = {
    OPEN: "bg-slate-100 text-slate-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    IN_REVIEW: "bg-indigo-100 text-indigo-700",
    RESOLVED: "bg-emerald-100 text-emerald-700",
    CLOSED: "bg-gray-200 text-gray-600",
    REOPENED: "bg-amber-100 text-amber-700",
};

const ISSUE_SEVERITY_STYLES: Record<IssueSeverity, string> = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-amber-100 text-amber-700",
    HIGH: "bg-orange-100 text-orange-700",
    CRITICAL: "bg-red-100 text-red-700",
};

const ISSUE_PRIORITY_STYLES: Record<IssuePriority, string> = {
    LOW: "bg-emerald-100 text-emerald-700",
    MEDIUM: "bg-amber-100 text-amber-700",
    HIGH: "bg-orange-100 text-orange-700",
    URGENT: "bg-red-100 text-red-700",
};

export function toSelectOptions<T extends string>(
    values: readonly T[],
    labels: Record<T, string>,
) {
    return values.map((value) => ({ value, label: labels[value] }));
}

export function getStyleFromMap<T extends string>(
    styles: Record<T, string>,
    value: string,
): string {
    return styles[value as T] ?? "bg-slate-100 text-slate-700";
}

export const ISSUE_STATUS_OPTIONS = toSelectOptions(
    ISSUE_STATUSES,
    ISSUE_STATUS_LABELS,
);

export const ISSUE_SEVERITY_OPTIONS = toSelectOptions(
    ISSUE_SEVERITIES,
    ISSUE_SEVERITY_LABELS,
);

export const ISSUE_PRIORITY_OPTIONS = toSelectOptions(
    ISSUE_PRIORITIES,
    ISSUE_PRIORITY_LABELS,
);

export function getIssueStatusStyle(status: string): string {
    return getStyleFromMap(ISSUE_STATUS_STYLES, status);
}

export function getIssueSeverityStyle(severity: string): string {
    return getStyleFromMap(ISSUE_SEVERITY_STYLES, severity);
}

export function getIssuePriorityStyle(priority: string): string {
    return getStyleFromMap(ISSUE_PRIORITY_STYLES, priority);
}

export function formatIssueLabel(value: string): string {
    return (
        ISSUE_STATUS_LABELS[value as IssueStatus] ??
        ISSUE_SEVERITY_LABELS[value as IssueSeverity] ??
        ISSUE_PRIORITY_LABELS[value as IssuePriority] ??
        value.replaceAll("_", " ")
    );
}
