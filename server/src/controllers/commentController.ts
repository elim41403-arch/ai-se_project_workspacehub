import type { Request, Response } from "express";
import {
  createComment,
  deleteComment,
  getCommentById,
  listComments,
  updateComment,
} from "../services/commentService";
import { sendSuccess } from "../utils/apiResponse";

/**
 * Returns comments for the task identified by the parent route.
 * @example GET /api/tasks/:id/comments
 */
export const listCommentsController = async (req: Request, res: Response) => {
  const { id: taskId } = req.params;
  const comments = await listComments(req.auth!, taskId);
  return sendSuccess(res, comments);
};

/**
 * Creates a comment authored by the authenticated user.
 * @example POST /api/tasks/:id/comments with { "content": "Progress update" }
 */
export const createCommentController = async (
  req: Request<Record<string, string>, unknown, Record<string, unknown>>,
  res: Response,
) => {
  const { id: taskId } = req.params;
  const comment = await createComment(req.auth!, taskId, req.body);
  return sendSuccess(res, comment, 201);
};

/**
 * Returns one comment belonging to the task identified by the parent route.
 * @example GET /api/tasks/:id/comments/:commentId
 */
export const getCommentController = async (req: Request, res: Response) => {
  const { id: taskId, commentId } = req.params;
  const comment = await getCommentById(req.auth!, taskId, commentId);
  return sendSuccess(res, comment);
};

/**
 * Updates a comment's content when the caller is allowed to manage it.
 * @example PATCH /api/tasks/:id/comments/:commentId with { "content": "Revised" }
 */
export const updateCommentController = async (
  req: Request<Record<string, string>, unknown, Record<string, unknown>>,
  res: Response,
) => {
  const { id: taskId, commentId } = req.params;
  const comment = await updateComment(req.auth!, taskId, commentId, req.body);
  return sendSuccess(res, comment);
};

/**
 * Deletes a comment when the caller is its author or an organization owner/admin.
 * @example DELETE /api/tasks/:id/comments/:commentId
 */
export const deleteCommentController = async (req: Request, res: Response) => {
  const { id: taskId, commentId } = req.params;
  const result = await deleteComment(req.auth!, taskId, commentId);
  return sendSuccess(res, result);
};