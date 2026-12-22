import { getStyleFromMap } from "@/constants/issue";
import { validateLength, validateRequired } from "@/utils/validation";
import type {
    CommentEntityType,
    CreateCommentRequest,
} from "@/types/comment";

export const COMMENT_PAGE_LIMIT = 20;
export const COMMENT_MAX_LENGTH = 5000;

export const COMMENT_HISTORY_ACTION_STYLES: Record<string, string> = {
    CREATE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    UPDATE: "bg-amber-50 text-amber-700 border-amber-200",
    DELETE: "bg-rose-50 text-rose-700 border-rose-200",
};

export function getCommentHistoryActionStyle(action: string): string {
    return getStyleFromMap(COMMENT_HISTORY_ACTION_STYLES, action.toUpperCase());
}

export function validateCommentContent(content: string): string | undefined {
    return (
        validateRequired(content, "Comment") ||
        validateLength(content, "Comment", { min: 1, max: COMMENT_MAX_LENGTH })
    );
}

export function buildCreateCommentPayload(
    entityType: CommentEntityType,
    entityId: string,
    content: string,
): CreateCommentRequest {
    return {
        entityType,
        taskId: entityType === "TASK" ? entityId : undefined,
        issueId: entityType === "ISSUE" ? entityId : undefined,
        content: content.trim(),
    };
}
