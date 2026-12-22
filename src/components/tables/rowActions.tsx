"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";

import ActionMenu, { type ActionMenuItem } from "@/components/ui/action-menu";
import Button from "@/components/ui/button";

interface CrudActionItemsOptions {
    canEdit?: boolean;
    canDelete?: boolean;
    editLabel?: string;
    onEdit?: () => void;
    onDelete?: () => void;
    disabled?: boolean;
}

/**
 * Builds standard Edit/Delete ActionMenu items for table rows.
 */
export function buildCrudActionItems({
    canEdit = false,
    canDelete = false,
    editLabel = "Edit",
    onEdit,
    onDelete,
    disabled = false,
}: CrudActionItemsOptions): ActionMenuItem[] {
    return [
        ...(canEdit && onEdit
            ? [
                  {
                      key: "edit",
                      label: editLabel,
                      icon: <Pencil size={14} />,
                      onClick: onEdit,
                      disabled,
                  },
              ]
            : []),
        ...(canDelete && onDelete
            ? [
                  {
                      key: "delete",
                      label: "Delete",
                      icon: <Trash2 size={14} />,
                      tone: "danger" as const,
                      onClick: onDelete,
                      disabled,
                  },
              ]
            : []),
    ];
}

interface RowActionsProps {
    viewHref: string;
    itemName: string;
    items?: ActionMenuItem[];
    disabled?: boolean;
}

/**
 * Standardized table row actions: a view link plus either a direct icon button
 * (when a single mutation is permitted) or a three-dot ActionMenu.
 */
export default function RowActions({
    viewHref,
    itemName,
    items = [],
    disabled = false,
}: RowActionsProps) {
    return (
        <div className="inline-flex items-center justify-end gap-1">
            <Link
                href={viewHref}
                aria-label={`View ${itemName}`}
                className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
            >
                <Eye size={17} />
            </Link>
            {items.length === 1 && (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={items[0].onClick}
                    disabled={disabled || items[0].disabled}
                    aria-label={`${items[0].label} ${itemName}`}
                    className="h-8 w-8 rounded-lg p-0 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                    {items[0].icon}
                </Button>
            )}
            {items.length > 1 && (
                <ActionMenu
                    ariaLabel={`Actions for ${itemName}`}
                    disabled={disabled}
                    items={items}
                />
            )}
        </div>
    );
}
