import Link from "next/link";

export default function NotFound() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
            <p className="text-sm font-semibold text-indigo-600">404</p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
                Page not found
            </h1>
            <p className="mt-2 text-sm text-slate-500">
                The page you are looking for does not exist or has been moved.
            </p>
            <Link
                href="/dashboard"
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
                Back to home
            </Link>
        </main>
    );
}
