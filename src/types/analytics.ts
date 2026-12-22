export type WorkloadStatus = "LIGHT" | "BALANCED" | "OVERLOADED";

export interface AnalyticsProjectInfo {
    id: string;
    name: string;
    description: string | null;
    status: string;
    startDate: string | null;
    endDate: string | null;
    organizationId: string;
    membersCount: number;
}

export interface AnalyticsTaskStats {
    total: number;
    completed: number;
    overdue: number;
    completionPercentage: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
}

export interface AnalyticsIssueStats {
    total: number;
    open: number;
    resolved: number;
    byStatus: Record<string, number>;
}

export interface AnalyticsMilestoneStats {
    total: number;
    completed: number;
    overdue: number;
    byStatus: Record<string, number>;
}

export interface AnalyticsTimeTrackingStats {
    totalHours: number;
    approvedHours: number;
    pendingHours: number;
    draftHours: number;
}

export interface ProjectDashboardResponse {
    project: AnalyticsProjectInfo;
    tasks: AnalyticsTaskStats;
    issues: AnalyticsIssueStats;
    milestones: AnalyticsMilestoneStats;
    timeTracking: AnalyticsTimeTrackingStats;
    cachedAt: string;
}

export interface ProjectWorkloadMember {
    userId: string;
    name: string;
    email: string;
    projectRole: string;
    activeTasksCount: number;
    completedTasksCount: number;
    assignedIssuesCount: number;
    totalLoggedHours: number;
    approvedLoggedHours: number;
    workloadStatus: WorkloadStatus;
}

export interface ProjectWorkloadResponse {
    projectId: string;
    members: ProjectWorkloadMember[];
    cachedAt: string;
}
