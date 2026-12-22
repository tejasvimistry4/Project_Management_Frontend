import MilestoneDetailsPage from "@/features/milestones/components/milestone-details-page";

export default async function MilestoneDetailsRoute({
    params,
}: {
    params: Promise<{ milestoneId: string }>;
}) {
    const { milestoneId } = await params;

    return <MilestoneDetailsPage milestoneId={milestoneId} />;
}
