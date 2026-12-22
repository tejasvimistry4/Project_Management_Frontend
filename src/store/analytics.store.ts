import type {
    ProjectDashboardResponse,
    ProjectWorkloadResponse,
} from "@/types/analytics";
import { createResourceStore } from "@/utils/store";

interface AnalyticsData {
    dashboard: ProjectDashboardResponse | null;
    workload: ProjectWorkloadResponse | null;
}

export const useAnalyticsStore = createResourceStore<AnalyticsData>({
    dashboard: null,
    workload: null,
});
