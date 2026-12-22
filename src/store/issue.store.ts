import type { PaginationMeta } from "@/types/api";
import type { Issue, IssueHistory } from "@/types/issue";
import { createResourceStore } from "@/utils/store";

interface IssueData {
    issues: Issue[];
    meta: PaginationMeta | null;
    selectedIssue: Issue | null;
    history: IssueHistory[];
}

export const useIssueStore = createResourceStore<IssueData>({
    issues: [],
    meta: null,
    selectedIssue: null,
    history: [],
});
