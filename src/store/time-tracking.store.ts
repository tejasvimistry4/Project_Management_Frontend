import type { PaginationMeta } from "@/types/api";
import type { TimeEntry } from "@/types/time-entry";
import { createResourceStore } from "@/utils/store";

interface TimeTrackingData {
    entries: TimeEntry[];
    meta: PaginationMeta | null;
    selectedEntry: TimeEntry | null;
    pendingApprovals: TimeEntry[];
    pendingMeta: PaginationMeta | null;
}

export const useTimeTrackingStore = createResourceStore<TimeTrackingData>({
    entries: [],
    meta: null,
    selectedEntry: null,
    pendingApprovals: [],
    pendingMeta: null,
});
