import { Types } from "mongoose";
import { Comment } from "../models/Comment";
import { Task } from "../models/Task";
import type { AuthPayload } from "../types/domain";
import { AppError } from "../utils/appError";
import { assertFound } from "../utils/scopedQuery";
import { requireString } from "../utils/validators";
import { canManageComment } from "./permissionService";

/**
 * Confirms that the task exists in the authenticated user's organization.
 * @example await ensureTaskExists(actor, taskId);
 */
const ensureTaskExists = async (actor: AuthPayload, taskId: string) => {
  if (!Types.ObjectId.isValid(taskId)) {
    throw new AppError("Task ID is invalid", 400);
  }

  const task = await Task.findOne({
    _id: taskId,
    organizationId: actor.organizationId,
  });
  assertFound(task, "Task");
};

/**
 * Lists a task's comments newest first after confirming the task exists.
 * @example await listComments(actor, taskId);
 */
export const listComments = async (actor: AuthPayload, taskId: string) => {
  await ensureTaskExists(actor, taskId);

  return Comment.find({
    taskId,
    organizationId: actor.organizationId,
  }).sort({ createdAt: -1 });
};

/**
 * Creates a comment using the authenticated user as its author.
 * @example await createComment(actor, taskId, { content: "Progress update" });
 */
export const createComment = async (
  actor: AuthPayload,
  taskId: string,
  payload: Record<string, unknown>,
) => {
  await ensureTaskExists(actor, taskId);
  const content = requireString(payload.content, "Comment content");

  return Comment.create({
    organizationId: actor.organizationId,
    taskId,
    authorId: actor.userId,
    content,
  });
};

/**
 * Gets one comment belonging to the specified task and organization.
 * @example await getCommentById(actor, taskId, commentId);
 */
export const getCommentById = async (
  actor: AuthPayload,
  taskId: string,
  commentId: string,
) => {
  await ensureTaskExists(actor, taskId);

  if (!Types.ObjectId.isValid(commentId)) {
    throw new AppError("Comment ID is invalid", 400);
  }

  const comment = await Comment.findOne({
    _id: commentId,
    taskId,
    organizationId: actor.organizationId,
  });
  return assertFound(comment, "Comment");
};

/**
 * Updates comment content only for its author or an organization owner/admin.
 * @example await updateComment(actor, taskId, commentId, { content: "Revised" });
 */
export const updateComment = async (
  actor: AuthPayload,
  taskId: string,
  commentId: string,
  payload: Record<string, unknown>,
) => {
  const comment = await getCommentById(actor, taskId, commentId);
  const content = requireString(payload.content, "Comment content");

  if (!canManageComment(actor, String(comment.authorId))) {
    throw new AppError("You do not have permission to update this comment", 403);
  }

  comment.content = content;
  await comment.save();
  return comment;
};

/**
 * Deletes a comment only for its author or an organization owner/admin.
 * @example await deleteComment(actor, taskId, commentId);
 */
export const deleteComment = async (
  actor: AuthPayload,
  taskId: string,
  commentId: string,
) => {
  const comment = await getCommentById(actor, taskId, commentId);

  if (!canManageComment(actor, String(comment.authorId))) {
    throw new AppError("You do not have permission to delete this comment", 403);
  }

  await comment.deleteOne();
  return { deleted: true };
};