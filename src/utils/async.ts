/**
 * Returns a new busy-ID lookup map with the given ID added or removed.
 */
export function toggleBusyId(
    record: Record<string, boolean>,
    id: string,
    busy: boolean,
): Record<string, boolean> {
    const next = { ...record };
    if (busy) {
        next[id] = true;
    } else {
        delete next[id];
    }
    return next;
}
