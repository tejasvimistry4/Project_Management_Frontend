import type { PaginationMeta } from "@/types/api";

export const TIMESHEET_STATUSES = [
    "DRAFT",
    "SUBMITTED",
    "APPROVED",
    "REJECTED",
] as const;

export type TimesheetStatus = (typeof TIMESHEET_STATUSES)[number];

export type TimeEntrySortBy = "workDate" | "hours" | "status";
export type TimeEntrySortOrder = "asc" | "desc";

export interface TimeEntryUserSummary {
    id: string;
    name: string;
    email: string;
    role: string;
}

export interface TimeEntryTaskSummary {
    id: string;
    title: string;
    status: string;
    priority: string;
    projectId: string;
    project: {
        id: string;
        name: string;
        organizationId: string;
    };
}

export interface TimeEntry {
    id: string;
    taskId: string;
    userId: string;
    hours: number;
    workDate: string;
    notes: string | null;
    status: TimesheetStatus;
    submittedAt: string | null;
    approvedAt: string | null;
    approvedBy: string | null;
    rejectedAt: string | null;
    rejectionReason: string | null;
    createdAt: string;
    updatedAt: string;
    task: TimeEntryTaskSummary;
    user: TimeEntryUserSummary;
}

export interface PaginatedTimeEntries {
    data: TimeEntry[];
    meta: PaginationMeta;
}

export type HoursByStatus = Record<TimesheetStatus, number>;

export interface CreateTimeEntryRequest {
    taskId: string;
    hours: number;
    workDate: string;
    notes?: string;
}

export interface UpdateTimeEntryRequest {
    taskId?: string;
    hours?: number;
    workDate?: string;
    notes?: string;
}

export interface TimeEntryQueryParams {
    projectId?: string;
    taskId?: string;
    userId?: string;
    status?: TimesheetStatus;
    startDate?: string;
    endDate?: string;
    sortBy?: TimeEntrySortBy;
    sortOrder?: TimeEntrySortOrder;
    page?: number;
    limit?: number;
}

export interface PendingApprovalsQueryParams {
    projectId?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
}

export interface DailyTimesheetQueryParams {
    date?: string;
    userId?: string;
    projectId?: string;
}

export interface WeeklyTimesheetQueryParams {
    startDate?: string;
    userId?: string;
    projectId?: string;
}

export interface DailyTimesheetResponse {
    date: string;
    user: TimeEntryUserSummary;
    totalHours: number;
    hoursByStatus: HoursByStatus;
    entriesCount: number;
    entries: TimeEntry[];
}

export interface WeeklyDailyBreakdown {
    date: string;
    dayOfWeek: string;
    hours: number;
    entriesCount: number;
}

export interface WeeklyTaskMatrixRow {
    taskId: string;
    taskTitle: string;
    projectId: string;
    projectName: string;
    dailyHours: Record<string, number>;
    totalHours: number;
    entries: TimeEntry[];
}

export interface WeeklyTimesheetResponse {
    weekStartDate: string;
    weekEndDate: string;
    user: TimeEntryUserSummary;
    totalHours: number;
    overallStatus: TimesheetStatus;
    hoursByStatus: HoursByStatus;
    dailyBreakdown: WeeklyDailyBreakdown[];
    taskMatrix: WeeklyTaskMatrixRow[];
    entries: TimeEntry[];
}

export interface SubmitTimesheetRequest {
    entryIds?: string[];
    startDate?: string;
    endDate?: string;
    projectId?: string;
}

export interface SubmitTimesheetResponse {
    message: string;
    submittedCount: number;
    entryIds: string[];
}

export interface RecallTimesheetResponse {
    message: string;
    recalledCount: number;
    entryIds: string[];
}

export interface ApproveTimeEntriesRequest {
    entryIds: string[];
    comment?: string;
}

export interface ApproveTimeEntriesResponse {
    message: string;
    approvedCount: number;
    entryIds: string[];
}

export interface RejectTimeEntriesRequest {
    entryIds: string[];
    rejectionReason: string;
}

export interface RejectTimeEntriesResponse {
    message: string;
    rejectedCount: number;
    entryIds: string[];
}

export interface ProjectSummaryQueryParams {
    startDate?: string;
    endDate?: string;
    status?: TimesheetStatus;
}

export interface UserSummaryQueryParams {
    startDate?: string;
    endDate?: string;
    projectId?: string;
    status?: TimesheetStatus;
}

export interface ProjectSummaryUserBreakdown {
    userId: string;
    userName: string;
    email: string;
    totalHours: number;
    hoursByStatus: HoursByStatus;
    percentage: number;
}

export interface ProjectSummaryTaskBreakdown {
    taskId: string;
    taskTitle: string;
    status: string;
    priority: string;
    totalHours: number;
    percentage: number;
}

export interface DailyTrendPoint {
    date: string;
    hours: number;
}

export interface ProjectSummaryResponse {
    project: {
        id: string;
        name: string;
        organizationId: string;
        status: string;
    };
    dateRange: {
        startDate: string | null;
        endDate: string | null;
    };
    totalHours: number;
    hoursByStatus: HoursByStatus;
    userBreakdown: ProjectSummaryUserBreakdown[];
    taskBreakdown: ProjectSummaryTaskBreakdown[];
    dailyTrend: DailyTrendPoint[];
}

export interface UserSummaryProjectBreakdown {
    projectId: string;
    projectName: string;
    totalHours: number;
    percentage: number;
}

export interface UserSummaryTaskBreakdown {
    taskId: string;
    taskTitle: string;
    projectId: string;
    projectName: string;
    totalHours: number;
}

export interface UserSummaryResponse {
    user: TimeEntryUserSummary;
    dateRange: {
        startDate: string | null;
        endDate: string | null;
    };
    totalHours: number;
    hoursByStatus: HoursByStatus;
    projectBreakdown: UserSummaryProjectBreakdown[];
    taskBreakdown: UserSummaryTaskBreakdown[];
    dailyDistribution: DailyTrendPoint[];
}

export interface DeleteTimeEntryResponse {
    message: string;
    id: string;
}

export interface TimeEntryAuditEntry {
    id: string;
    userId: string;
    entityType: string;
    entityId: string;
    action: string;
    metadata: Record<string, unknown> | null;
    createdAt: string;
    user: TimeEntryUserSummary;
}

export interface TimeEntryAuditTrailResponse {
    entryId: string;
    history: TimeEntryAuditEntry[];
}

export interface TimeEntryFormState {
    projectId: string;
    taskId: string;
    hours: string;
    workDate: string;
    notes: string;
}
