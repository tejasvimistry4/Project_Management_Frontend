"use client";

import Button from "@/components/ui/button";

export default function Error({
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
            <h1 className="text-2xl font-bold text-slate-900">
                Something went wrong
            </h1>
            <p className="mt-2 text-sm text-slate-500">
                An unexpected error occurred. Please try again.
            </p>
            <Button onClick={reset} className="mt-6">
                Try again
            </Button>
        </main>
    );
}
