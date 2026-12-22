export function getInitials(
    name: string,
    fallback = "U",
    maxLength = 2,
): string {
    const initials = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, maxLength)
        .join("")
        .toUpperCase();

    return initials || fallback;
}

export function pluralize(
    count: number,
    singular: string,
    plural = `${singular}s`,
): string {
    return count === 1 ? singular : plural;
}
