import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const uploads = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
}); // Batas ukuran file 5MB

export const uploadCloudinary = (field) => [
  uploads.single(field),
  async (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({ message: "File tidak ditemukan" });
    }
    try {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "artconnect_karya",
      });

      req.body.imageUrl = result.secure_url;
      req.body.public_id = result.public_id;
      // hapus file sementara dari server
      if (req.file && req.file.path) {
        try {
          fs.unlinkSync(req.file.path);
        } catch {}
      }
      next();
    } catch (error) {
      if (req.file && req.file.path) {
        try {
          fs.unlinkSync(req.file.path);
        } catch {}
      }
      return res
        .status(500)
        .json({
          message: "Gagal mengunggah ke Cloudinary",
          errorDetail: error.message,
        });
    }
  },
];
