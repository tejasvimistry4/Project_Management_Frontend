
"use client";

import { useEffect, useState } from "react";

import { analyticsService } from "@/services/analytics/analytics-service";
import { projectService } from "@/services/project/project.service";
import { useAnalyticsStore } from "@/store/analytics.store";
import { useProjectStore } from "@/store/project.store";
import { getApiErrorMessage } from "@/utils/api-error";

export function useAnalytics() {
    const { projects, setProjects } = useProjectStore();
    const {
        dashboard,
        setDashboard,
        workload,
        setWorkload,
        reset: resetAnalyticsStore,
    } = useAnalyticsStore();

    const [selectedProjectId, setSelectedProjectId] = useState("");
    const [state, setState] = useState({
        projectsLoading: projects.length === 0,
        loading: true,
        error: "",
        tick: 0,
    });

    useEffect(() => resetAnalyticsStore, [resetAnalyticsStore]);

    useEffect(() => {
        if (projects.length > 0) return;
        let active = true;

        projectService
            .getProjects({ includeArchived: false })
            .then((data) => {
                if (active) setProjects(data);
            })
            .catch(() => {})
            .finally(() => {
                if (active) {
                    setState((s) => ({ ...s, projectsLoading: false }));
                }
            });

        return () => {
            active = false;
        };
    }, [projects.length, setProjects]);

    const activeProjectId = selectedProjectId || projects[0]?.id || "";

    useEffect(() => {
        if (!activeProjectId) {
            if (!state.projectsLoading) {
                Promise.resolve().then(() =>
                    setState((s) => ({ ...s, loading: false })),
                );
            }
            return;
        }

        let active = true;

        Promise.all([
            analyticsService.getProjectDashboard(activeProjectId),
            analyticsService.getProjectWorkload(activeProjectId),
        ])
            .then(([dashboardRes, workloadRes]) => {
                if (!active) return;
                setDashboard(dashboardRes);
                setWorkload(workloadRes);
                setState((s) => ({ ...s, loading: false, error: "" }));
            })
            .catch((err) => {
                if (!active) return;
                setState((s) => ({
                    ...s,
                    loading: false,
                    error: getApiErrorMessage(
                        err,
                        "Failed to load project analytics.",
                    ),
                }));
            });

        return () => {
            active = false;
        };
    }, [
        activeProjectId,
        state.projectsLoading,
        state.tick,
        setDashboard,
        setWorkload,
    ]);

    return {
        projects,
        activeProjectId,
        dashboard,
        workload,
        state,
        projectOptions: projects.map((p) => ({ value: p.id, label: p.name })),
        selectProject: (projectId: string) => {
            setState((s) => ({ ...s, loading: true, error: "" }));
            setSelectedProjectId(projectId);
        },
        refresh: () =>
            setState((s) => ({ ...s, loading: true, tick: s.tick + 1 })),
    };
}
