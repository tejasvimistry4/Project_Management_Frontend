/**
 * Returns true when an audit history entry represents a comment action
 * (already displayed in the Comments History tab).
 */
export function isCommentHistoryEntry(entry: {
    oldValue: Record<string, unknown> | null;
    newValue: Record<string, unknown> | null;
}): boolean {
    return Boolean(entry.oldValue?.commentId || entry.newValue?.commentId);
}

/**
 * Formats an audit history value map into a readable comma-separated summary.
 */
export function formatHistoryValues(
    value: Record<string, unknown> | null,
    memberNamesById: Map<string, string>,   
    formatField?: (key: string, item: unknown) => string | null | undefined,
): string {
    if (!value) return "—";
    return Object.entries(value)
        .map(([key, item]) => {
            if (key === "assigneeId") {
                if (!item) return "assignee: Unassigned";
                const name = memberNamesById.get(String(item));
                return `assignee: ${name ?? String(item)}`;
            }
            const formatted = formatField?.(key, item);
            if (formatted !== null && formatted !== undefined) {
                return `${key}: ${formatted}`;
            }
            return `${key}: ${String(item)}`;
        })
        .join(", ");
}
