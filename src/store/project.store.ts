import type { Project } from "@/types/project";
import type { ProjectMember } from "@/types/project-member";
import { createResourceStore } from "@/utils/store";

interface ProjectData {
    projects: Project[];
    selectedProject: Project | null;
    members: ProjectMember[];
}

export const useProjectStore = createResourceStore<ProjectData>({
    projects: [],
    selectedProject: null,
    members: [],
});
