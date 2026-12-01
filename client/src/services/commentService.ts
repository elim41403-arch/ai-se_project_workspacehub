import type { Comment } from "../types/models";
import { api, unwrapResponse } from "./api";

export const commentService = {
  /**
   * Loads comments belonging to a task.
   * @example await commentService.list(taskId)
   */
  list: (taskId: string) => {
    if (!taskId.trim()) {
      throw new Error("Task ID is required");
    }

    return unwrapResponse<Comment[]>(
      api.get(`/tasks/${encodeURIComponent(taskId)}/comments`),
    );
  },

  /**
   * Saves a comment on a task and returns the persisted comment.
   * @example await commentService.create(taskId, { content: "Progress update" })
   */
  create: (taskId: string, payload: Pick<Comment, "content">) => {
    if (!taskId.trim()) {
      throw new Error("Task ID is required");
    }

    if (!payload.content.trim()) {
      throw new Error("Comment content is required");
    }

    return unwrapResponse<Comment>(
      api.post(`/tasks/${encodeURIComponent(taskId)}/comments`, payload),
    );
  },

  /**
   * Updates a comment's content and returns the persisted comment.
   * @example await commentService.update(taskId, commentId, { content: "Revised update" })
   */
  update: (taskId: string, commentId: string, payload: { content: string }) => {
    if (!taskId.trim()) {
      throw new Error("Task ID is required");
    }

    if (!commentId.trim()) {
      throw new Error("Comment ID is required");
    }

    if (!payload.content.trim()) {
      throw new Error("Comment content is required");
    }

    return unwrapResponse<Comment>(
      api.patch(
        `/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`,
        payload,
      ),
    );
  },

  /**
   * Deletes a comment from a task.
   * @example await commentService.delete(taskId, commentId)
   */
  delete: (taskId: string, commentId: string) => {
    if (!taskId.trim()) {
      throw new Error("Task ID is required");
    }

    if (!commentId.trim()) {
      throw new Error("Comment ID is required");
    }

    return unwrapResponse<{ deleted: boolean }>(
      api.delete(
        `/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`,
      ),
    );
  },
};
