import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";

import Button from "@/components/ui/button";

interface ListToolbarProps {
    summary: ReactNode;
    onRefresh?: () => void;
    loading?: boolean;
    actions?: ReactNode;
    className?: string;
}

/**
 * Reusable summary bar showing item count and optional refresh/extra actions.
 */
export default function ListToolbar({
    summary,
    onRefresh,
    loading = false,
    actions,
    className = "",
}: ListToolbarProps) {
    return (
        <div className={`flex items-center justify-between px-0.5 ${className}`}>
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
                {summary}
            </p>

            {(onRefresh || actions) && (
                <div className="flex items-center gap-2">
                    {actions}
                    {onRefresh && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onRefresh}
                            disabled={loading}
                            leftIcon={
                                <RefreshCw
                                    size={14}
                                    className={loading ? "animate-spin" : ""}
                                />
                            }
                            className="font-medium sm:text-sm"
                        >
                            Refresh
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}
