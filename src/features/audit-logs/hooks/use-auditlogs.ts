"use client";

import { useEffect, useMemo, useState } from "react";

import {
    AUDIT_ACTION_OPTIONS,
    AUDIT_ENTITY_TYPE_OPTIONS,
    AUDIT_LOG_PAGE_LIMIT,
} from "@/constants/auditLog";
import { useDebounce } from "@/hooks/use-debounce";
import { auditLogService } from "@/services/audit-log/audit-log-service";
import { projectService } from "@/services/project/project.service";
import { useAuditLogStore } from "@/store/audit-log.store";
import { useProjectStore } from "@/store/project.store";
import type {
    AuditAction,
    AuditLog,
    AuditLogQueryParams,
} from "@/types/audit-log";
import { getApiErrorMessage } from "@/utils/api-error";
import { pluralize } from "@/utils/string";

export type AuditLogTab = "all" | "my" | "project";

const ACTION_OPTIONS = [
    { value: "ALL", label: "All actions" },
    ...AUDIT_ACTION_OPTIONS,
];

const ENTITY_TYPE_OPTIONS = [
    { value: "ALL", label: "All entities" },
    ...AUDIT_ENTITY_TYPE_OPTIONS,
];

export function useAuditLogs() {
    const { projects, setProjects } = useProjectStore();
    const {
        logs,
        setLogs,
        meta,
        setMeta,
        selectedLog,
        setSelectedLog,
        entityHistory,
        setEntityHistory,
        reset: resetAuditStore,
    } = useAuditLogStore();

    const [activeTab, setActiveTab] = useState<AuditLogTab>("all");
    const [dataState, setDataState] = useState({
        projectsLoading: projects.length === 0,
        loading: true,
        error: "",
        tick: 0,
    });
    const [queryState, setQueryState] = useState({
        search: "",
        actionFilter: "ALL",
        entityTypeFilter: "ALL",
        projectId: "ALL",
        startDate: "",
        endDate: "",
        page: 1,
    });
    const [detailModal, setDetailModal] = useState({
        isOpen: false,
        loading: false,
        error: "",
    });

    const debouncedSearch = useDebounce(queryState.search, 300);

    useEffect(() => resetAuditStore, [resetAuditStore]);

    useEffect(() => {
        if (projects.length > 0) return;
        let active = true;

        projectService
            .getProjects({ includeArchived: true })
            .then((data) => {
                if (active) setProjects(data);
            })
            .catch(() => {})
            .finally(() => {
                if (active) {
                    setDataState((s) => ({ ...s, projectsLoading: false }));
                }
            });

        return () => {
            active = false;
        };
    }, [projects.length, setProjects]);

    const appliedFilters = useMemo<AuditLogQueryParams>(
        () => ({
            page: queryState.page,
            limit: AUDIT_LOG_PAGE_LIMIT,
            ...(debouncedSearch.trim()
                ? { search: debouncedSearch.trim() }
                : {}),
            ...(queryState.actionFilter !== "ALL"
                ? { action: queryState.actionFilter as AuditAction }
                : {}),
            ...(queryState.entityTypeFilter !== "ALL"
                ? { entityType: queryState.entityTypeFilter }
                : {}),
            ...(queryState.projectId !== "ALL"
                ? { projectId: queryState.projectId }
                : {}),
            ...(queryState.startDate
                ? { startDate: queryState.startDate }
                : {}),
            ...(queryState.endDate ? { endDate: queryState.endDate } : {}),
        }),
        [debouncedSearch, queryState],
    );

    const effectiveProjectId =
        queryState.projectId !== "ALL"
            ? queryState.projectId
            : (projects[0]?.id ?? "");

    useEffect(() => {
        let active = true;

        let request: ReturnType<typeof auditLogService.getAuditLogs>;
        if (activeTab === "my") {
            request = auditLogService.getMyActivity({
                page: queryState.page,
                limit: AUDIT_LOG_PAGE_LIMIT,
            });
        } else if (activeTab === "project") {
            if (!effectiveProjectId) {
                if (!dataState.projectsLoading) {
                    Promise.resolve().then(() => {
                        if (active) {
                            setLogs([]);
                            setMeta(null);
                            setDataState((s) => ({ ...s, loading: false }));
                        }
                    });
                }
                return () => {
                    active = false;
                };
            }
            request = auditLogService.getProjectAuditLogs(effectiveProjectId, {
                page: queryState.page,
                limit: AUDIT_LOG_PAGE_LIMIT,
            });
        } else {
            request = auditLogService.getAuditLogs(appliedFilters);
        }

        request
            .then((res) => {
                if (!active) return;
                setLogs(res.data);
                setMeta(res.meta);
                setDataState((s) => ({ ...s, loading: false, error: "" }));
            })
            .catch((err) => {
                if (!active) return;
                setDataState((s) => ({
                    ...s,
                    loading: false,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load audit logs.",
                    ),
                }));
            });

        return () => {
            active = false;
        };
    }, [
        activeTab,
        appliedFilters,
        dataState.projectsLoading,
        dataState.tick,
        effectiveProjectId,
        queryState.page,
        setLogs,
        setMeta,
    ]);

    async function openLogDetails(log: AuditLog) {
        setSelectedLog(log);
        setEntityHistory([]);
        setDetailModal({ isOpen: true, loading: true, error: "" });

        try {
            const [freshLog, entityRes] = await Promise.all([
                auditLogService.getAuditLog(log.id),
                auditLogService.getEntityAuditLogs(
                    log.entityType,
                    log.entityId,
                ),
            ]);
            setSelectedLog(freshLog);
            setEntityHistory(entityRes.history);
            setDetailModal({ isOpen: true, loading: false, error: "" });
        } catch (err) {
            setDetailModal({
                isOpen: true,
                loading: false,
                error: getApiErrorMessage(
                    err,
                    "Failed to load audit log details.",
                ),
            });
        }
    }

    const total = meta?.total ?? logs.length;
    const summaryText = `Showing ${logs.length} of ${total} ${pluralize(total, "log")}`;

    return {
        activeTab,
        logs,
        meta,
        selectedLog,
        entityHistory,
        summaryText,
        effectiveProjectId,
        dataState,
        queryState,
        detailModal,
        options: {
            actions: ACTION_OPTIONS,
            entityTypes: ENTITY_TYPE_OPTIONS,
            projects: projects.map((p) => ({ value: p.id, label: p.name })),
            projectFilters: [
                { value: "ALL", label: "All projects" },
                ...projects.map((p) => ({ value: p.id, label: p.name })),
            ],
        },
        setActiveTab: (tab: AuditLogTab) => {
            setDataState((s) => ({ ...s, loading: true, error: "" }));
            setQueryState((s) => ({ ...s, page: 1 }));
            setActiveTab(tab);
        },
        setPage: (page: number) => {
            setDataState((s) => ({ ...s, loading: true }));
            setQueryState((s) => ({ ...s, page }));
        },
        setFilter: <K extends keyof typeof queryState>(
            field: K,
            value: (typeof queryState)[K],
        ) => {
            setDataState((s) => ({ ...s, loading: true }));
            setQueryState((s) => ({ ...s, [field]: value, page: 1 }));
        },
        clearFilters: () => {
            setDataState((s) => ({ ...s, loading: true }));
            setQueryState({
                search: "",
                actionFilter: "ALL",
                entityTypeFilter: "ALL",
                projectId: "ALL",
                startDate: "",
                endDate: "",
                page: 1,
            });
        },
        refresh: () =>
            setDataState((s) => ({ ...s, loading: true, tick: s.tick + 1 })),
        openLogDetails,
        closeDetailModal: () => {
            setDetailModal({ isOpen: false, loading: false, error: "" });
            setSelectedLog(null);
            setEntityHistory([]);
        },
    };
}
