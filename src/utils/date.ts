const dateFormatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
});

function parseValidDate(
    value: string | Date | null | undefined,
): Date | null {
    if (!value) return null;

    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

function formatWith(
    formatter: Intl.DateTimeFormat,
    value: string | Date | null | undefined,
    fallback = "Not set",
): string {
    const date = parseValidDate(value);
    return date ? formatter.format(date) : fallback;
}

export function formatDate(
    value: string | Date | null | undefined,
    fallback = "Not set",
): string {
    return formatWith(dateFormatter, value, fallback);
}

export function formatDateTime(
    value: string | Date | null | undefined,
    fallback = "Not set",
): string {
    return formatWith(dateTimeFormatter, value, fallback);
}

export function formatDateRange(
    startDate: string | Date | null | undefined,
    endDate: string | Date | null | undefined,
    fallback = "Not set",
    separator = " – ",
): string {
    return `${formatDate(startDate, fallback)}${separator}${formatDate(endDate, fallback)}`;
}

export function toDateInputValue(
    value: string | Date | null | undefined,
): string {
    if (!value) return "";

    if (typeof value === "string") {
        return value.slice(0, 10);
    }

    const date = parseValidDate(value);
    if (!date) return "";

    return date.toISOString().slice(0, 10);
}

export function getTodayDateString(): string {
    return new Date().toISOString().slice(0, 10);
}

export function getWeekStartString(dateStr: string): string {
    const d = new Date(`${dateStr}T00:00:00`);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d.toISOString().slice(0, 10);
}

export function shiftDateString(dateStr: string, days: number): string {
    const d = new Date(`${dateStr}T00:00:00`);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
}

export function toIsoDate(
    value: string,
    time = "00:00:00.000Z",
): string | undefined {
    const trimmed = value.trim();
    return trimmed ? `${trimmed}T${time}` : undefined;
}
