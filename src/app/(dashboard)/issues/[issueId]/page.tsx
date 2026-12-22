import IssueDetailsPage from "@/features/issues/components/issue-details-page";

export default async function IssueDetailsRoute({
    params,
}: {
    params: Promise<{ issueId: string }>;
}) {
    const { issueId } = await params;

    return <IssueDetailsPage issueId={issueId} />;
}
