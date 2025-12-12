import express from "express";
import { register, login, logout } from "../controllers/AuthController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/adminMiddleware.js";

// NOTE: jangan buat `app` di file route — gunakan `router` dan pasang CORS di `app.js` utama.
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

router.get("/verify", authenticateToken, (req, res) => {
  res.status(200).json({ message: "Token valid", userId: req.userId });
});

// Endpoint khusus admin (contoh)
router.get("/admin/test", authenticateToken, isAdmin, (req, res) => {
  return res.status(200).json({
    message: "Halo admin, endpoint ini hanya bisa diakses oleh admin",
    userId: req.userId,
    role: req.userRole,
  });
});

export default router;
