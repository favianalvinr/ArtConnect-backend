import User from "../model/user.js";

// Middleware untuk memastikan user adalah admin
export const isAdmin = async (req, res, next) => {
  try {
    const userId = req.userId;
    const roleFromToken = req.userRole;

    // Jika token sudah memuat role = 'admin', cukup cek dari situ
    if (roleFromToken && roleFromToken === "admin") {
      return next();
    }

    // Fallback: cek ke database jika perlu
    if (!userId) {
      return res.status(401).json({ message: "User tidak terautentikasi" });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    if (user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Hanya admin yang bisa mengakses resource ini" });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Terjadi kesalahan saat memeriksa role admin",
      errorDetail: error.message,
    });
  }
};
