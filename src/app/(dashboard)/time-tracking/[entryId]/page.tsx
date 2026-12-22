import TimeEntryDetailsPage from "@/features/time-tracking/components/time-entry-details-page";

export default async function TimeEntryDetailsRoute({
    params,
}: {
    params: Promise<{ entryId: string }>;
}) {
    const { entryId } = await params;

    return <TimeEntryDetailsPage entryId={entryId} />;
}
