"use client";

import {
    ArrowUpDown,
    Loader2,
    MessageSquare,
    Pencil,
    Send,
    Trash2,
    X,
} from "lucide-react";

import Textarea from "@/components/forms/textarea";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState from "@/components/ui/empty-state";
import Pagination from "@/components/ui/Pagination";
import { COMMENT_MAX_LENGTH } from "@/constants/comment";
import { useComment } from "@/features/comment/components/hooks/use-comment";
import { formatDateTime } from "@/utils/date";
import type { CommentEntityType } from "@/types/comment";

interface CommentsSectionProps {
    entityType: CommentEntityType;
    entityId: string;
    onCountChange?: (total: number) => void;
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase() || "?";
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CommentsSection(props: CommentsSectionProps) {
    const {
        currentUser,
        comments,
        meta,
        commentsState,
        formState,
        editState,
        deleteState,
        ...actions
    } = useComment(props);

    return (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="font-semibold text-slate-900">
                            Comments
                        </h2>
                        {meta && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                {meta.total}
                            </span>
                        )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        Discuss updates and collaborate on this{" "}
                        {props.entityType === "TASK" ? "task" : "issue"}
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={actions.toggleSortOrder}
                    leftIcon={<ArrowUpDown size={14} />}
                >
                    {commentsState.sortOrder === "asc"
                        ? "Oldest first"
                        : "Newest first"}
                </Button>
            </div>

            <div className="space-y-5 p-5">
                <form
                    onSubmit={actions.handleCreateComment}
                    className="space-y-3"
                >
                    <Alert message={formState.error} />
                    <Textarea
                        id={`new-comment-${props.entityId}`}
                        placeholder="Write a comment..."
                        value={formState.content}
                        onChange={(e) => actions.setNewContent(e.target.value)}
                        rows={3}
                        maxLength={COMMENT_MAX_LENGTH}
                        disabled={formState.submitting}
                    />
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-400">
                            {formState.content.length}/{COMMENT_MAX_LENGTH}
                        </span>
                        <Button
                            type="submit"
                            size="sm"
                            loading={formState.submitting}
                            disabled={!formState.content.trim()}
                            leftIcon={<Send size={14} />}
                        >
                            Post comment
                        </Button>
                    </div>
                </form>

                {commentsState.error && <Alert message={commentsState.error} />}

                {commentsState.loading ? (
                    <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading comments...
                    </div>
                ) : comments.length === 0 ? (
                    <EmptyState
                        icon={
                            <MessageSquare className="h-8 w-8 text-slate-300" />
                        }
                        title="No comments yet"
                        description="Be the first to leave a comment."
                    />
                ) : (
                    <div
                        className={`space-y-3 ${
                            comments.length > 3
                                ? "max-h-96 overflow-y-auto pr-1"
                                : ""
                        }`}
                    >
                        {comments.map((comment) => {
                            const isAuthor =
                                currentUser?.id === comment.userId;
                            const isEdited =
                                comment.updatedAt !== comment.createdAt;
                            const isEditing = editState.id === comment.id;

                            return (
                                <div
                                    key={comment.id}
                                    className="rounded-xl border border-slate-200 bg-slate-50/40 p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                                                {getInitials(comment.user.name)}
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-sm font-semibold text-slate-900">
                                                        {comment.user.name}
                                                    </span>
                                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                                                        {comment.user.role}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500">
                                                    {formatDateTime(
                                                        comment.createdAt,
                                                    )}
                                                    {isEdited && (
                                                        <span className="ml-1.5 text-slate-400">
                                                            (edited)
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        {isAuthor && !isEditing && (
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        actions.startEdit(
                                                            comment,
                                                        )
                                                    }
                                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                                                    title="Edit comment"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        actions.setDeleteTarget(
                                                            comment,
                                                        )
                                                    }
                                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                    title="Delete comment"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {isEditing ? (
                                        <div className="mt-3 space-y-2">
                                            <Textarea
                                                value={editState.content}
                                                onChange={(e) =>
                                                    actions.setEditContent(
                                                        e.target.value,
                                                    )
                                                }
                                                rows={3}
                                                maxLength={COMMENT_MAX_LENGTH}
                                                disabled={editState.saving}
                                            />
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={actions.cancelEdit}
                                                    disabled={editState.saving}
                                                    leftIcon={<X size={14} />}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    loading={editState.saving}
                                                    disabled={
                                                        !editState.content.trim()
                                                    }
                                                    onClick={() =>
                                                        void actions.handleSaveEdit(
                                                            comment.id,
                                                        )
                                                    }
                                                >
                                                    Save
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                            {comment.content}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                <Pagination
                    meta={meta}
                    page={commentsState.page}
                    loading={commentsState.loading}
                    onPageChange={actions.handlePageChange}
                />
            </div>

            <ConfirmModal
                open={Boolean(deleteState.target)}
                onClose={() => actions.setDeleteTarget(null)}
                onConfirm={actions.handleConfirmDelete}
                title="Delete comment"
                message="Are you sure you want to delete this comment? This action cannot be undone."
                confirmText="Delete"
                loading={deleteState.deleting}
            />
        </section>
    );
}
