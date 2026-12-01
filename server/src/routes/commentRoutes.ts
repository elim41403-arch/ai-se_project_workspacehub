import { Router } from "express";
import {
  createCommentController,
  deleteCommentController,
  getCommentController,
  listCommentsController,
  updateCommentController,
} from "../controllers/commentController";
import { asyncHandler } from "../utils/asyncHandler";

const commentRouter = Router({ mergeParams: true });

commentRouter.get("/", asyncHandler(listCommentsController));
commentRouter.post("/", asyncHandler(createCommentController));
commentRouter.get("/:commentId", asyncHandler(getCommentController));
commentRouter.patch("/:commentId", asyncHandler(updateCommentController));
commentRouter.delete("/:commentId", asyncHandler(deleteCommentController));

export default commentRouter;