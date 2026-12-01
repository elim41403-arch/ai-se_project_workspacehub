import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../hooks/useAuth";
import { commentService } from "../services/commentService";
import type { Comment, User } from "../types/models";
import { formatDateTime } from "../utils/date";
import { canManageComment } from "../utils/permissions";

interface TaskCommentsProps {
  taskId: string;
  commentCount: number;
  users: User[];
}

/**
 * Shows a task's saved comments and a form for adding comments.
 * Example: <TaskComments taskId={task._id} commentCount={task.commentCount} users={users} />
 */
export const TaskComments = ({
  taskId,
  commentCount,
  users,
}: TaskCommentsProps) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!isExpanded || hasLoaded) {
      return;
    }

    let isCurrent = true;
    setIsLoading(true);
    setLoadError(null);

    commentService
      .list(taskId)
      .then((loadedComments) => {
        if (isCurrent) {
          setComments(loadedComments);
          setHasLoaded(true);
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setLoadError(
            error instanceof Error ? error.message : "Unable to load comments",
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [hasLoaded, isExpanded, taskId]);

  /**
   * Saves a non-empty comment and prepends the persisted result.
   * Example: submitting "I'll take this" displays the saved comment first.
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = commentText.trim();

    if (!taskId.trim() || !content) {
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const newComment = await commentService.create(taskId, { content });
      setComments((current) => [newComment, ...current]);
      setCommentText("");
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Unable to add comment",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Starts inline editing for a comment.
   * @example handleEdit(comment)
   */
  const handleEdit = (comment: Comment) => {
    setEditingCommentId(comment._id);
    setEditingContent(comment.content);
    setActionError(null);
  };

  /**
   * Saves edited comment content and replaces the local comment.
   * @example handleSave(comment._id)
   */
  const handleSave = async (commentId: string) => {
    const content = editingContent.trim();

    if (!commentId.trim() || !content) {
      return;
    }

    setActionError(null);

    try {
      const updatedComment = await commentService.update(taskId, commentId, {
        content,
      });
      setComments((current) =>
        current.map((comment) =>
          comment._id === commentId ? updatedComment : comment,
        ),
      );
      setEditingCommentId(null);
      setEditingContent("");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update comment",
      );
    }
  };

  /**
   * Deletes a comment and removes it from the local comment list.
   * @example handleDelete(comment._id)
   */
  const handleDelete = async (commentId: string) => {
    if (!commentId.trim()) {
      return;
    }

    setActionError(null);

    try {
      await commentService.delete(taskId, commentId);
      setComments((current) =>
        current.filter((comment) => comment._id !== commentId),
      );
      if (editingCommentId === commentId) {
        setEditingCommentId(null);
        setEditingContent("");
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete comment",
      );
    }
  };

  return (
    <> 
      <button
        className="ml-auto rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70"
        onClick={() => setIsExpanded((current) => !current)}
        type="button"
      >
        {isExpanded ? "Hide Comments" : `Show Comments (${commentCount})`}
      </button>
      {isExpanded ? (
        <section className="basis-full rounded-2xl border border-slate-200 p-4">
          <form
            className="space-y-3"
            onSubmit={(event) => void handleSubmit(event)}
          >
            <textarea
              className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 transition hover:border-slate-300 placeholder:text-[#94A3B880]"
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Write a comment"
              value={commentText}
            />
            <button
              className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!commentText.trim() || isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Adding comment..." : "Add comment"}
            </button>
          </form>
          {submitError ? (
            <p className="mt-3 text-sm text-danger" role="alert">
              {submitError}
            </p>
          ) : null}
          {actionError ? (
            <p className="mt-3 text-sm text-danger" role="alert">
              {actionError}
            </p>
          ) : null}
          {isLoading ? (
            <p className="mt-4 text-sm text-slate-500" role="status">
              Loading comments...
            </p>
          ) : null}
          {loadError ? (
            <p className="mt-4 text-sm text-danger" role="alert">
              {loadError}
            </p>
          ) : null}
          <ul className="mt-4 space-y-3">
            {comments.map((comment) => {
              const author = users.find(
                (candidate) => candidate._id === comment.authorId,
              );
              const canManage = canManageComment(user, comment);

              return (
                <li
                  className="rounded-2xl border border-slate-200 p-4"
                  key={comment._id}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-semibold text-ink">
                      {author
                        ? `${author.firstName} ${author.lastName}`
                        : "Unknown user"}
                    </p>
                    <time
                      className="text-xs text-slate-500"
                      dateTime={comment.createdAt}
                    >
                      {formatDateTime(comment.createdAt)}
                    </time>
                    {canManage ? (
                      <div className="ml-auto flex flex-col items-end gap-1">
                        <button
                          className="min-w-20 rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70"
                          onClick={() => handleEdit(comment)}
                          type="button"
                        >
                          Update
                        </button>
                        <button
                          className="rounded-[10px] px-3 py-1 text-sm font-normal text-danger transition hover:bg-rose-50 active:opacity-70"
                          onClick={() => void handleDelete(comment._id)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    ) : null}
                  </div>
                  {editingCommentId === comment._id ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        className="min-h-20 w-full rounded-xl border border-slate-200 px-3 py-2"
                        onChange={(event) =>
                          setEditingContent(event.target.value)
                        }
                        value={editingContent}
                      />
                      <div className="flex gap-2">
                        <button
                          className="min-w-20 rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-80 active:opacity-70 disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={!editingContent.trim()}
                          onClick={() => void handleSave(comment._id)}
                          type="button"
                        >
                          Update
                        </button>
                        <button
                          className="rounded-[10px] px-4 py-2 text-sm font-normal text-danger transition hover:bg-rose-50 active:opacity-70"
                          onClick={() => {
                            setEditingCommentId(null);
                            setEditingContent("");
                            setActionError(null);
                          }}
                          type="button"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-slate-600">{comment.content}</p>
                  )}
                </li>
              );
            })}
          </ul>
          {!isLoading && !loadError && hasLoaded && comments.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No comments yet.</p>
          ) : null}
        </section>
      ) : null}
    </>
  );
};
