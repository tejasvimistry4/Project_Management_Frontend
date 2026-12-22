import { getStyleFromMap, toSelectOptions } from "@/constants/issue";
import { toDateInputValue, toIsoDate } from "@/utils/date";
import { validateLength, validateRequired } from "@/utils/validation";
import {
    MILESTONE_STATUSES,
    type CreateMilestoneRequest,
    type Milestone,
    type MilestoneFormState,
    type MilestoneStatus,
    type UpdateMilestoneRequest,
} from "@/types/milestone";

export const INITIAL_MILESTONE_FORM: MilestoneFormState = {
    projectId: "",
    name: "",
    description: "",
    startDate: "",
    dueDate: "",
    status: "PLANNED",
};

export function milestoneToFormState(milestone: Milestone): MilestoneFormState {
    return {
        projectId: milestone.projectId,
        name: milestone.name,
        description: milestone.description ?? "",
        startDate: toDateInputValue(milestone.startDate),
        dueDate: toDateInputValue(milestone.dueDate),
        status: milestone.status,
    };
}

export function buildCreateMilestonePayload(
    form: MilestoneFormState,
): CreateMilestoneRequest {
    const description = form.description.trim();
    const startDate = toIsoDate(form.startDate);
    const dueDate = toIsoDate(form.dueDate);
    return {
        projectId: form.projectId,
        name: form.name.trim(),
        ...(description ? { description } : {}),
        ...(startDate ? { startDate } : {}),
        ...(dueDate ? { dueDate } : {}),
        status: form.status,
    };
}

export function buildUpdateMilestonePayload(
    form: MilestoneFormState,
): UpdateMilestoneRequest {
    return {
        name: form.name.trim(),
        description: form.description.trim(),
        startDate: toIsoDate(form.startDate) ?? null,
        dueDate: toIsoDate(form.dueDate) ?? null,
        status: form.status,
    };
}

export function validateMilestoneForm(
    form: MilestoneFormState,
    requireProjectId = false,
): string | undefined {
    const basicError =
        (requireProjectId && !form.projectId
            ? "Please select a project."
            : undefined) ??
        validateRequired(form.name, "Milestone name") ??
        validateLength(form.name, "Milestone name", { min: 2, max: 200 }) ??
        validateLength(form.description, "Description", { max: 5000 });

    if (basicError) return basicError;

    if (form.startDate && form.dueDate && form.dueDate < form.startDate) {
        return "Due date must be on or after the start date.";
    }

    return undefined;
}

const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
    PLANNED: "Planned",
    IN_PROGRESS: "In progress",
    COMPLETED: "Completed",
    OVERDUE: "Overdue",
    CANCELLED: "Cancelled",
};

const MILESTONE_STATUS_STYLES: Record<MilestoneStatus, string> = {
    PLANNED: "bg-slate-100 text-slate-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
    OVERDUE: "bg-red-100 text-red-700",
    CANCELLED: "bg-gray-200 text-gray-600",
};

export const MILESTONE_STATUS_OPTIONS = toSelectOptions(
    MILESTONE_STATUSES,
    MILESTONE_STATUS_LABELS,
);

export function getMilestoneStatusStyle(status: string): string {
    return getStyleFromMap(MILESTONE_STATUS_STYLES, status);
}

export function formatMilestoneLabel(value: string): string {
    return (
        MILESTONE_STATUS_LABELS[value as MilestoneStatus] ??
        value.replaceAll("_", " ")
    );
}
