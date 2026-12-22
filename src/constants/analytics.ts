import { getStyleFromMap } from "@/constants/issue";
import type { WorkloadStatus } from "@/types/analytics";

export const WORKLOAD_STATUS_LABELS: Record<WorkloadStatus, string> = {
    LIGHT: "Light",
    BALANCED: "Balanced",
    OVERLOADED: "Overloaded",
};

export const WORKLOAD_STATUS_STYLES: Record<WorkloadStatus, string> = {
    LIGHT: "bg-sky-100 text-sky-700",
    BALANCED: "bg-emerald-100 text-emerald-700",
    OVERLOADED: "bg-rose-100 text-rose-700",
};

export function formatWorkloadStatus(status: string): string {
    return (
        WORKLOAD_STATUS_LABELS[status as WorkloadStatus] ??
        status.replaceAll("_", " ")
    );
}

export function getWorkloadStatusStyle(status: string): string {
    return getStyleFromMap(WORKLOAD_STATUS_STYLES, status);
}
