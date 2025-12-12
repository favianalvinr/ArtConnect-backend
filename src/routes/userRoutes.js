import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  getMyProfile,
  updateMyProfile,
  getUserProfile,
  getUserArts,
} from "../controllers/userController.js";
import { uploadCloudinary } from "../middleware/uploadMiddleware.js";
import User from "../model/user.js";

const router = express.Router();

// Profil sendiri
router.get("/me", authenticateToken, getMyProfile);
router.put("/me", authenticateToken, updateMyProfile);

// Upload avatar and update user.avatar
router.post(
  "/me/avatar",
  authenticateToken,
  uploadCloudinary("avatar"),
  async (req, res) => {
    try {
      const user = await User.findByPk(req.userId);
      if (!user)
        return res.status(404).json({ message: "User tidak ditemukan" });

      user.avatar = req.body.imageUrl;
      await user.save();

      return res
        .status(200)
        .json({ message: "avatar updated", avatar: user.avatar });
    } catch (error) {
      return res
        .status(500)
        .json({
          message: "Gagal memperbarui avatar",
          errorDetail: error.message,
        });
    }
  }
);

// Profil user lain
router.get("/:id", getUserProfile);

// Portofolio (karya milik user tertentu)
router.get("/:id/arts", getUserArts);

export default router;
