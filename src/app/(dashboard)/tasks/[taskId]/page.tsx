import TaskDetailsPage from "@/features/tasks/components/task-details-page";

export default async function TaskDetailsRoute({
    params,
}: {
    params: Promise<{ taskId: string }>;
}) {
    const { taskId } = await params;

    return <TaskDetailsPage taskId={taskId} />;
}