import Link from "next/link";
import { FolderKanban } from "lucide-react";

import { APP_NAME } from "@/constants/app";

interface BrandLogoProps {
    href?: string;
    size?: "sm" | "md";
    tone?: "dark" | "light";
}

const sizeStyles = {
    sm: {
        badge: "h-8 w-8 rounded-lg",
        icon: 18,
        text: "text-base",
    },
    md: {
        badge: "h-10 w-10 rounded-xl",
        icon: 22,
        text: "text-xl",
    },
};

const toneStyles = {
    dark: "text-slate-900",
    light: "text-white",
};

/**
 * Brand logo linking to the specified destination with size and tone variants.
 */
export default function BrandLogo({
    href = "/",
    size = "md",
    tone = "dark",
}: BrandLogoProps) {
    const currentSize = sizeStyles[size];

    return (
        <Link
            href={href}
            className="inline-flex items-center gap-2.5 font-bold tracking-tight"
        >
            <span
                className={`flex items-center justify-center bg-indigo-600 text-white shadow-sm ${currentSize.badge}`}
            >
                <FolderKanban size={currentSize.icon} />
            </span>
            <span className={`${currentSize.text} ${toneStyles[tone]}`}>
                {APP_NAME}
            </span>
        </Link>
    );
}
