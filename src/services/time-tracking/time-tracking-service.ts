import api from "@/services/api/axios";
import type {
    ApproveTimeEntriesRequest,
    ApproveTimeEntriesResponse,
    CreateTimeEntryRequest,
    DailyTimesheetQueryParams,
    DailyTimesheetResponse,
    DeleteTimeEntryResponse,
    PaginatedTimeEntries,
    PendingApprovalsQueryParams,
    ProjectSummaryQueryParams,
    ProjectSummaryResponse,
    RecallTimesheetResponse,
    RejectTimeEntriesRequest,
    RejectTimeEntriesResponse,
    SubmitTimesheetRequest,
    SubmitTimesheetResponse,
    TimeEntry,
    TimeEntryAuditTrailResponse,
    TimeEntryQueryParams,
    UpdateTimeEntryRequest,
    UserSummaryQueryParams,
    UserSummaryResponse,
    WeeklyTimesheetQueryParams,
    WeeklyTimesheetResponse,
} from "@/types/time-entry";

export const timeTrackingService = {
    async createTimeEntry(data: CreateTimeEntryRequest): Promise<TimeEntry> {
        const response = await api.post<TimeEntry>("/time-entries", data);
        return response.data;
    },

    async getTimeEntries(
        params: TimeEntryQueryParams = {},
    ): Promise<PaginatedTimeEntries> {
        const response = await api.get<PaginatedTimeEntries>("/time-entries", {
            params,
        });
        return response.data;
    },

    async getTimeEntry(id: string): Promise<TimeEntry> {
        const response = await api.get<TimeEntry>(`/time-entries/${id}`);
        return response.data;
    },

    async updateTimeEntry(
        id: string,
        data: UpdateTimeEntryRequest,
    ): Promise<TimeEntry> {
        const response = await api.patch<TimeEntry>(
            `/time-entries/${id}`,
            data,
        );
        return response.data;
    },

    async deleteTimeEntry(id: string): Promise<DeleteTimeEntryResponse> {
        const response = await api.delete<DeleteTimeEntryResponse>(
            `/time-entries/${id}`,
        );
        return response.data;
    },

    async getAuditTrail(id: string): Promise<TimeEntryAuditTrailResponse> {
        const response = await api.get<TimeEntryAuditTrailResponse>(
            `/time-entries/${id}/audit-trail`,
        );
        return response.data;
    },

    async getDailyTimesheet(
        params: DailyTimesheetQueryParams = {},
    ): Promise<DailyTimesheetResponse> {
        const response = await api.get<DailyTimesheetResponse>(
            "/time-entries/timesheet/daily",
            { params },
        );
        return response.data;
    },

    async getWeeklyTimesheet(
        params: WeeklyTimesheetQueryParams = {},
    ): Promise<WeeklyTimesheetResponse> {
        const response = await api.get<WeeklyTimesheetResponse>(
            "/time-entries/timesheet/weekly",
            { params },
        );
        return response.data;
    },

    async submitTimesheet(
        data: SubmitTimesheetRequest,
    ): Promise<SubmitTimesheetResponse> {
        const response = await api.post<SubmitTimesheetResponse>(
            "/time-entries/timesheet/submit",
            data,
        );
        return response.data;
    },

    async recallTimesheet(
        entryIds: string[],
    ): Promise<RecallTimesheetResponse> {
        const response = await api.post<RecallTimesheetResponse>(
            "/time-entries/timesheet/recall",
            { entryIds },
        );
        return response.data;
    },

    async getPendingApprovals(
        params: PendingApprovalsQueryParams = {},
    ): Promise<PaginatedTimeEntries> {
        const response = await api.get<PaginatedTimeEntries>(
            "/time-entries/approvals/pending",
            { params },
        );
        return response.data;
    },

    async approveEntries(
        data: ApproveTimeEntriesRequest,
    ): Promise<ApproveTimeEntriesResponse> {
        const response = await api.post<ApproveTimeEntriesResponse>(
            "/time-entries/approvals/approve",
            data,
        );
        return response.data;
    },

    async rejectEntries(
        data: RejectTimeEntriesRequest,
    ): Promise<RejectTimeEntriesResponse> {
        const response = await api.post<RejectTimeEntriesResponse>(
            "/time-entries/approvals/reject",
            data,
        );
        return response.data;
    },

    async getProjectSummary(
        projectId: string,
        params: ProjectSummaryQueryParams = {},
    ): Promise<ProjectSummaryResponse> {
        const response = await api.get<ProjectSummaryResponse>(
            `/time-entries/summary/project/${projectId}`,
            { params },
        );
        return response.data;
    },

    async getUserSummary(
        params: UserSummaryQueryParams = {},
    ): Promise<UserSummaryResponse> {
        const response = await api.get<UserSummaryResponse>(
            "/time-entries/summary/user",
            { params },
        );
        return response.data;
    },

    async getUserSummaryById(
        userId: string,
        params: UserSummaryQueryParams = {},
    ): Promise<UserSummaryResponse> {
        const response = await api.get<UserSummaryResponse>(
            `/time-entries/summary/user/${userId}`,
            { params },
        );
        return response.data;
    },
};
