"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";

import {
    COMMENT_PAGE_LIMIT,
    buildCreateCommentPayload,
    validateCommentContent,
} from "@/constants/comment";
import { commentService } from "@/services/comment/comment-service";
import { useAuthStore } from "@/store/auth.store";
import { useCommentStore } from "@/store/comment.store";
import type {
    Comment,
    CommentEntityType,
    CommentSortOrder,
} from "@/types/comment";
import { getApiErrorMessage } from "@/utils/api-error";

interface UseCommentOptions {
    entityType: CommentEntityType;
    entityId: string;
    onCountChange?: (total: number) => void;
}

export function useComment({
    entityType,
    entityId,
    onCountChange,
}: UseCommentOptions) {
    const currentUser = useAuthStore((state) => state.user);
    const {
        comments,
        setComments,
        meta,
        setMeta,
        reset: resetCommentStore,
    } = useCommentStore();

    const [commentsState, setCommentsState] = useState({
        page: 1,
        sortOrder: "asc" as CommentSortOrder,
        tick: 0,
        loading: true,
        error: "",
    });
    const [formState, setFormState] = useState({
        content: "",
        submitting: false,
        error: "",
    });
    const [editState, setEditState] = useState<{
        id: string | null;
        content: string;
        saving: boolean;
    }>({ id: null, content: "", saving: false });
    const [deleteState, setDeleteState] = useState<{
        target: Comment | null;
        deleting: boolean;
    }>({ target: null, deleting: false });

    useEffect(() => resetCommentStore, [entityId, resetCommentStore]);

    useEffect(() => {
        if (!entityId) return;
        let active = true;

        const params = {
            page: commentsState.page,
            limit: COMMENT_PAGE_LIMIT,
            sortOrder: commentsState.sortOrder,
        };
        const request =
            entityType === "TASK"
                ? commentService.getTaskComments(entityId, params)
                : commentService.getIssueComments(entityId, params);

        request
            .then((res) => {
                if (!active) return;
                setComments(res.data);
                setMeta(res.meta);
                setCommentsState((s) => ({ ...s, error: "", loading: false }));
                onCountChange?.(res.meta.total);
            })
            .catch((err) => {
                if (!active) return;
                setCommentsState((s) => ({
                    ...s,
                    error: getApiErrorMessage(err, "Failed to load comments."),
                    loading: false,
                }));
            });

        return () => {
            active = false;
        };
    }, [
        entityId,
        entityType,
        commentsState.page,
        commentsState.sortOrder,
        commentsState.tick,
        onCountChange,
        setComments,
        setMeta,
    ]);

    const refreshComments = () =>
        setCommentsState((s) => ({ ...s, loading: true, tick: s.tick + 1 }));

    async function handleCreateComment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const validationError = validateCommentContent(formState.content);
        if (validationError) {
            setFormState((s) => ({ ...s, error: validationError }));
            return;
        }

        setFormState((s) => ({ ...s, submitting: true, error: "" }));

        try {
            await commentService.createComment(
                buildCreateCommentPayload(
                    entityType,
                    entityId,
                    formState.content,
                ),
            );
            setFormState({ content: "", submitting: false, error: "" });
            toast.success("Comment posted");
            refreshComments();
        } catch (err) {
            const message = getApiErrorMessage(err, "Failed to post comment.");
            setFormState((s) => ({ ...s, submitting: false, error: message }));
            toast.error(message);
        }
    }

    async function handleSaveEdit(commentId: string) {
        const validationError = validateCommentContent(editState.content);
        if (validationError) {
            toast.error(validationError);
            return;
        }

        setEditState((s) => ({ ...s, saving: true }));

        try {
            const updated = await commentService.updateComment(commentId, {
                content: editState.content.trim(),
            });
            setComments((prev) =>
                prev.map((item) => (item.id === commentId ? updated : item)),
            );
            setEditState({ id: null, content: "", saving: false });
            toast.success("Comment updated");
        } catch (err) {
            setEditState((s) => ({ ...s, saving: false }));
            toast.error(getApiErrorMessage(err, "Failed to update comment."));
        }
    }

    async function handleConfirmDelete() {
        if (!deleteState.target) return;
        setDeleteState((s) => ({ ...s, deleting: true }));

        try {
            await commentService.deleteComment(deleteState.target.id);
            setDeleteState({ target: null, deleting: false });
            toast.success("Comment deleted");
            refreshComments();
        } catch (err) {
            setDeleteState((s) => ({ ...s, deleting: false }));
            toast.error(getApiErrorMessage(err, "Failed to delete comment."));
        }
    }

    return {
        currentUser,
        comments,
        meta,
        commentsState,
        formState,
        editState,
        deleteState,
        setNewContent: (content: string) =>
            setFormState((s) => ({ ...s, content, error: "" })),
        setEditContent: (content: string) =>
            setEditState((s) => ({ ...s, content })),
        startEdit: (comment: Comment) =>
            setEditState({
                id: comment.id,
                content: comment.content,
                saving: false,
            }),
        cancelEdit: () =>
            setEditState({ id: null, content: "", saving: false }),
        setDeleteTarget: (target: Comment | null) =>
            setDeleteState({ target, deleting: false }),
        toggleSortOrder: () =>
            setCommentsState((s) => ({
                ...s,
                loading: true,
                page: 1,
                sortOrder: s.sortOrder === "asc" ? "desc" : "asc",
            })),
        handlePageChange: (page: number) =>
            setCommentsState((s) => ({ ...s, loading: true, page })),
        handleCreateComment,
        handleSaveEdit,
        handleConfirmDelete,
    };
}
