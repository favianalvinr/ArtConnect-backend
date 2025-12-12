import express from "express";
import {
  createArt,
  getAllArts,
  getArtById,
  updateArt,
  deleteArt,
  likeArt,
  unlikeArt,
  getCommentsByArt,
  createComment,
  deleteComment,
} from "../controllers/artController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { uploadCloudinary } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// arts
router.post("/", authenticateToken, uploadCloudinary("imageUrl"), createArt);
router.get("/", getAllArts);
router.get("/:id", getArtById);
router.put("/:id", authenticateToken, updateArt);
router.delete("/:id", authenticateToken, deleteArt);

// likes
router.post("/:id/like", authenticateToken, likeArt);
router.delete("/:id/like", authenticateToken, unlikeArt);

// comments
router.get("/:id/comments", getCommentsByArt);
router.post("/:id/comments", authenticateToken, createComment);
router.delete(
  "/:artId/comments/:commentId",
  authenticateToken,
  deleteComment
);

export default router;
