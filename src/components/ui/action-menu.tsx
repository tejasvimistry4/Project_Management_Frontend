"use client";

import { useCallback, useState, type ReactNode } from "react";
import { MoreVertical } from "lucide-react";

import Button from "@/components/ui/button";
import { useOutsideDismiss } from "@/hooks/use-outside-dismiss";

export interface ActionMenuItem {
    key: string;
    label: string;
    icon?: ReactNode;
    onClick: () => void;
    tone?: "default" | "danger";
    disabled?: boolean;
}

interface ActionMenuProps {
    items: ActionMenuItem[];
    ariaLabel: string;
    disabled?: boolean;
}

/**
 * Reusable row-level dropdown action menu triggered by a three-dot icon button.
 */
export default function ActionMenu({
    items,
    ariaLabel,
    disabled = false,
}: ActionMenuProps) {
    const [position, setPosition] = useState<{
        top: number;
        right: number;
    } | null>(null);

    const isOpen = Boolean(position);
    const closeMenu = useCallback(() => setPosition(null), []);

    useOutsideDismiss(isOpen, "[data-action-menu]", closeMenu);

    if (items.length === 0) return null;

    return (
        <div data-action-menu className="inline-flex justify-end">
            <Button
                variant="ghost"
                size="icon"
                onClick={(event) => {
                    if (isOpen) {
                        setPosition(null);
                        return;
                    }

                    const rect = event.currentTarget.getBoundingClientRect();
                    setPosition({
                        top: rect.bottom + 6,
                        right: window.innerWidth - rect.right,
                    });
                }}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                className="h-8 w-8 rounded-md p-0 text-slate-500 hover:text-slate-700"
            >
                <MoreVertical size={16} />
            </Button>

            {position && (
                <div
                    data-action-menu
                    role="menu"
                    style={{ top: position.top, right: position.right }}
                    className="fixed z-50 w-36 rounded-lg border border-slate-200 bg-white py-1 shadow-lg ring-1 ring-slate-900/5"
                >
                    {items.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            role="menuitem"
                            disabled={item.disabled}
                            onClick={() => {
                                setPosition(null);
                                item.onClick();
                            }}
                            className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium disabled:opacity-50 ${
                                item.tone === "danger"
                                    ? "text-red-600 hover:bg-red-50"
                                    : "text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
