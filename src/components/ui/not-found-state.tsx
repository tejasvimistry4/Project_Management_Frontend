import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import Alert from "@/components/ui/alert";

interface NotFoundStateProps {
    message: string;
    backHref: string;
    backLabel: string;
}

/**
 * Fallback view for missing or inaccessible detail records.
 */
export default function NotFoundState({
    message,
    backHref,
    backLabel,
}: NotFoundStateProps) {
    return (
        <div className="space-y-4">
            <Alert message={message} />
            <Link
                href={backHref}
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
            >
                <ArrowLeft size={16} />
                {backLabel}
            </Link>
        </div>
    );
}
