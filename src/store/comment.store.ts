import type { Comment, CommentPaginationMeta } from "@/types/comment";
import { createResourceStore } from "@/utils/store";

interface CommentData {
    comments: Comment[];
    meta: CommentPaginationMeta | null;
    selectedComment: Comment | null;
}

export const useCommentStore = createResourceStore<CommentData>({
    comments: [],
    meta: null,
    selectedComment: null,
});
