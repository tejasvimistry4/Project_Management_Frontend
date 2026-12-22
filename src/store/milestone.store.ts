import type { PaginationMeta } from "@/types/api";
import type { Milestone } from "@/types/milestone";
import { createResourceStore } from "@/utils/store";

interface MilestoneData {
    milestones: Milestone[];
    meta: PaginationMeta | null;
    selectedMilestone: Milestone | null;
}

export const useMilestoneStore = createResourceStore<MilestoneData>({
    milestones: [],
    meta: null,
    selectedMilestone: null,
});
