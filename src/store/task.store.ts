import type { PaginationMeta } from "@/types/api";
import type { Task, TaskHistory } from "@/types/task";
import { createResourceStore } from "@/utils/store";

interface TaskData {
    tasks: Task[];
    meta: PaginationMeta | null;
    selectedTask: Task | null;
    history: TaskHistory[];
}

export const useTaskStore = createResourceStore<TaskData>({
    tasks: [],
    meta: null,
    selectedTask: null,
    history: [],
});
