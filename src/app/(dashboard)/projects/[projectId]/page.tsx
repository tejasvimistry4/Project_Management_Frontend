import ProjectDetailsPage from "@/features/projects/components/project-details-page";

export default async function ProjectDetailsRoute({
    params,
}: {
    params: Promise<{ projectId: string }>;
}) {
    const { projectId } = await params;

    return <ProjectDetailsPage projectId={projectId} />;
}