import { Op } from "sequelize";
import Art from "../model/Art.js";
import User from "../model/user.js";
import ArtLike from "../model/ArtLike.js";
import ArtComment from "../model/ArtComment.js";

// Create a new art piece
export const createArt = async (req, res) => {
  const { title, description, imageUrl } = req.body;
  const userId = req.userId;

  try {
    const newArt = await Art.create({
      userId,
      title,
      description,
      imageUrl,
    });
    res.status(201).json({ message: "karya berhasil diunggah", art: newArt });
  } catch (error) {
    res
      .status(500)
      .json({ message: "gagal mengunggah karya", errorDetail: error.message });
  }
};

// Get all art pieces
export const getAllArts = async (req, res) => {
  try {
    const { q } = req.query;
    const where = {};
    if (q && q.trim() !== "") {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
      ];
    }

    const arts = await Art.findAll({
      where,
      include: [
        { model: User, as: "user", attributes: ["id", "name", "email"] },
        { model: ArtLike, as: "ArtLikes" },
      ],
    });
    res.status(200).json(arts);
  } catch (error) {
    res.status(500).json({
      message: "gagal mengambil data karya",
      errorDetail: error.message,
    });
  }
};

// Get a single art piece by ID
export const getArtById = async (req, res) => {
  const artId = req.params.id;
  try {
    const art = await Art.findByPk(artId, {
      include: [
        { model: User, as: "user", attributes: ["id", "name", "email"] },
        { model: ArtLike, as: "ArtLikes" },
      ],
    });
    if (!art) {
      return res.status(404).json({ message: "karya tidak ditemukan" });
    }
    res.status(200).json(art);
  } catch (error) {
    res.status(500).json({
      message: "gagal mengambil data karya",
      errorDetail: error.message,
    });
  }
};

// Update an art piece by ID
export const updateArt = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const art = await Art.findByPk(id);
    if (!art) {
      return res.status(404).json({ message: "karya tidak ditemukan" });
    }

    if (art.userId !== userId) {
      return res
        .status(403)
        .json({ message: "hanya pemilik yang bisa menguabah karya" });
    }

    const updatedAt = await art.update(req.body);
    res
      .status(200)
      .json({ message: "karya berhasil diperbarui", art: updatedAt });
  } catch (error) {
    res
      .status(500)
      .json({ message: "gagal memperbarui karya", errorDetail: error.message });
  }
};

// Delete an art piece by ID
export const deleteArt = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const art = await Art.findByPk(id);
    if (!art) {
      return res.status(404).json({ message: "karya tidak ditemukan" });
    }
    if (art.userId !== userId) {
      return res
        .status(403)
        .json({ message: "hanya pemilik yang bisa menghapus karya" });
    }

    await art.destroy();
    res.status(200).json({ message: "karya berhasil dihapus" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "gagal menghapus karya", errorDetail: error.message });
  }
};

// Like an art
export const likeArt = async (req, res) => {
  const userId = req.userId;
  const artId = req.params.id;

  try {
    const art = await Art.findByPk(artId);
    if (!art) {
      return res.status(404).json({ message: "karya tidak ditemukan" });
    }

    const [like, created] = await ArtLike.findOrCreate({
      where: { UserId: userId, ArtId: artId },
      defaults: { UserId: userId, ArtId: artId },
    });

    if (!created) {
      return res
        .status(200)
        .json({ message: "karya sudah di-like sebelumnya" });
    }

    return res.status(201).json({ message: "karya berhasil di-like" });
  } catch (error) {
    return res.status(500).json({
      message: "gagal melakukan like karya",
      errorDetail: error.message,
    });
  }
};

// Unlike an art
export const unlikeArt = async (req, res) => {
  const userId = req.userId;
  const artId = req.params.id;

  try {
    const like = await ArtLike.findOne({
      where: { UserId: userId, ArtId: artId },
    });

    if (!like) {
      return res.status(404).json({ message: "like tidak ditemukan" });
    }

    await like.destroy();
    return res.status(200).json({ message: "like berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({
      message: "gagal menghapus like",
      errorDetail: error.message,
    });
  }
};

// Get comments for an art
export const getCommentsByArt = async (req, res) => {
  const artId = req.params.id;

  try {
    const comments = await ArtComment.findAll({
      where: { ArtId: artId },
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json(comments);
  } catch (error) {
    return res.status(500).json({
      message: "gagal mengambil komentar",
      errorDetail: error.message,
    });
  }
};

// Create a comment on an art
export const createComment = async (req, res) => {
  const artId = req.params.id;
  const userId = req.userId;
  const { content } = req.body;

  if (!content || content.trim().length === 0) {
    return res
      .status(400)
      .json({ message: "konten komentar tidak boleh kosong" });
  }

  try {
    const art = await Art.findByPk(artId);
    if (!art) {
      return res.status(404).json({ message: "karya tidak ditemukan" });
    }

    const comment = await ArtComment.create({
      UserId: userId,
      ArtId: artId,
      content,
    });

    return res
      .status(201)
      .json({ message: "komentar berhasil ditambahkan", comment });
  } catch (error) {
    return res.status(500).json({
      message: "gagal menambahkan komentar",
      errorDetail: error.message,
    });
  }
};

// Delete a comment (owner or admin)
export const deleteComment = async (req, res) => {
  const userId = req.userId;
  const userRole = req.userRole;
  const { commentId } = req.params;

  try {
    const comment = await ArtComment.findByPk(commentId);
    if (!comment) {
      return res.status(404).json({ message: "komentar tidak ditemukan" });
    }

    if (comment.UserId !== userId && userRole !== "admin") {
      return res.status(403).json({
        message:
          "hanya pemilik komentar atau admin yang bisa menghapus komentar",
      });
    }

    await comment.destroy();
    return res.status(200).json({ message: "komentar berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({
      message: "gagal menghapus komentar",
      errorDetail: error.message,
    });
  }
};
