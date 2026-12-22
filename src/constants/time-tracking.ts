import { getStyleFromMap, toSelectOptions } from "@/constants/issue";
import { getTodayDateString, toDateInputValue } from "@/utils/date";
import { validateLength, validateRequired } from "@/utils/validation";
import {
    TIMESHEET_STATUSES,
    type CreateTimeEntryRequest,
    type TimeEntry,
    type TimeEntryFormState,
    type TimesheetStatus,
    type UpdateTimeEntryRequest,
} from "@/types/time-entry";

export const TIME_ENTRY_PAGE_LIMIT = 20;

export const TIMESHEET_STATUS_STYLES: Record<TimesheetStatus, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    SUBMITTED: "bg-amber-100 text-amber-800",
    APPROVED: "bg-emerald-100 text-emerald-800",
    REJECTED: "bg-rose-100 text-rose-700",
};

export const TIMESHEET_STATUS_LABELS: Record<TimesheetStatus, string> = {
    DRAFT: "Draft",
    SUBMITTED: "Submitted",
    APPROVED: "Approved",
    REJECTED: "Rejected",
};

export const TIMESHEET_STATUS_OPTIONS = toSelectOptions(
    TIMESHEET_STATUSES,
    TIMESHEET_STATUS_LABELS,
);

export function formatTimesheetLabel(value: string): string {
    return (
        TIMESHEET_STATUS_LABELS[value as TimesheetStatus] ??
        value.replaceAll("_", " ")
    );
}

export function getTimesheetStatusStyle(status: string): string {
    return getStyleFromMap(TIMESHEET_STATUS_STYLES, status);
}

export const INITIAL_TIME_ENTRY_FORM: TimeEntryFormState = {
    projectId: "",
    taskId: "",
    hours: "1",
    workDate: getTodayDateString(),
    notes: "",
};

export function timeEntryToFormState(entry: TimeEntry): TimeEntryFormState {
    return {
        projectId: entry.task.projectId,
        taskId: entry.taskId,
        hours: String(entry.hours),
        workDate: toDateInputValue(entry.workDate),
        notes: entry.notes ?? "",
    };
}

export function validateTimeEntryForm(
    form: TimeEntryFormState,
): string | undefined {
    const taskError = validateRequired(form.taskId, "Task");
    if (taskError) return taskError;

    const hours = Number(form.hours);
    if (!Number.isFinite(hours) || hours < 0.1 || hours > 24) {
        return "Hours must be between 0.1 and 24.";
    }

    const dateError = validateRequired(form.workDate, "Work date");
    if (dateError) return dateError;

    return validateLength(form.notes, "Notes", { max: 1000 });
}

export function buildCreateTimeEntryPayload(
    form: TimeEntryFormState,
): CreateTimeEntryRequest {
    const notes = form.notes.trim();
    return {
        taskId: form.taskId,
        hours: Number(form.hours),
        workDate: form.workDate,
        ...(notes ? { notes } : {}),
    };
}

export function buildUpdateTimeEntryPayload(
    form: TimeEntryFormState,
): UpdateTimeEntryRequest {
    return {
        taskId: form.taskId,
        hours: Number(form.hours),
        workDate: form.workDate,
        notes: form.notes.trim(),
    };
}
