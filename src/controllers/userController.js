import User from "../model/user.js";
import Art from "../model/Art.js";

// GET /api/users/me - profil user yang sedang login
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: ["id", "name", "email", "bio", "avatar", "role"],
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({
      message: "Gagal mengambil profil",
      errorDetail: error.message,
    });
  }
};

// PUT /api/users/me - update profil user (name, bio, avatar)
export const updateMyProfile = async (req, res) => {
  const { name, bio, avatar } = req.body;

  try {
    const user = await User.findByPk(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    // Update hanya field yang dikirim
    if (typeof name === "string") user.name = name;
    if (typeof bio === "string") user.bio = bio;
    if (typeof avatar === "string") user.avatar = avatar;

    await user.save();

    return res.status(200).json({
      message: "Profil berhasil diperbarui",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        avatar: user.avatar,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Gagal memperbarui profil",
      errorDetail: error.message,
    });
  }
};

// GET /api/users/:id - lihat profil user lain
export const getUserProfile = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByPk(id, {
      attributes: ["id", "name", "bio", "avatar"],
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({
      message: "Gagal mengambil profil user",
      errorDetail: error.message,
    });
  }
};

// GET /api/users/:id/arts - portofolio: daftar karya milik user tertentu
export const getUserArts = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const arts = await Art.findAll({
      where: { userId: id },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json(arts);
  } catch (error) {
    return res.status(500).json({
      message: "Gagal mengambil portofolio user",
      errorDetail: error.message,
    });
  }
};
