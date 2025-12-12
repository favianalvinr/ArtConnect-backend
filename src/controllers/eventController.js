// src/controllers/eventController.js
import Event from "../model/Event.js";
import { Op } from "sequelize";
import User from "../model/user.js";
import EventRegistration from "../model/EventRegistration.js";
import Art from "../model/Art.js";
import "../model/EventArtwork.js";

// Create new event
export const createEvent = async (req, res) => {
  const {
    title,
    description,
    date,
    time,
    location,
    imageUrl,
    price,
    organizerName,
  } = req.body;
  const userId = req.userId; // dari authMiddleware

  // Basic validation
  if (!title || String(title).trim() === "") {
    return res.status(400).json({ message: "title (judul) wajib diisi" });
  }

  // Coerce price to integer to avoid DB type errors
  const priceInt = price ? parseInt(price, 10) : 0;

  try {
    const event = await Event.create({
      title,
      description,
      date,
      time,
      location,
      imageUrl,
      price: priceInt,
      organizerName,
      UserId: userId,
    });

    return res.status(201).json({ message: "event berhasil dibuat", event });
  } catch (error) {
    console.error("createEvent error:", error);
    return res.status(500).json({
      message: "gagal membuat event",
      errorDetail: error.message,
    });
  }
};

// Tambahkan karya ke dalam event (hanya admin atau organizer)
export const addArtworkToEvent = async (req, res) => {
  const { id } = req.params; // EventId
  const { artId } = req.body;
  const requesterId = req.userId;
  const requesterRole = req.userRole;

  if (!artId) {
    return res.status(400).json({ message: "artId wajib diisi" });
  }

  try {
    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ message: "event tidak ditemukan" });
    }

    // Hanya admin atau organizer event yang boleh menambahkan karya ke event
    if (requesterRole !== "admin" && event.UserId !== requesterId) {
      return res.status(403).json({
        message:
          "hanya admin atau penyelenggara event yang boleh menambahkan karya",
      });
    }

    const art = await Art.findByPk(artId);
    if (!art) {
      return res.status(404).json({ message: "karya tidak ditemukan" });
    }

    // gunakan relasi many-to-many
    await event.addArtwork(art);

    return res
      .status(201)
      .json({ message: "karya berhasil ditambahkan ke event" });
  } catch (error) {
    return res.status(500).json({
      message: "gagal menambahkan karya ke event",
      errorDetail: error.message,
    });
  }
};

// Get all events
export const getAllEvents = async (req, res) => {
  try {
    const { q } = req.query;
    const where = {};
    if (q && q.trim() !== "") {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
        { location: { [Op.iLike]: `%${q}%` } },
      ];
    }

    const events = await Event.findAll({
      where,
      include: [
        {
          model: User,
          as: "organizer",
          attributes: ["id", "name", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json(events);
  } catch (error) {
    return res.status(500).json({
      message: "gagal mengambil data event",
      errorDetail: error.message,
    });
  }
};

// Get single event by id
export const getEventById = async (req, res) => {
  const { id } = req.params;

  try {
    const event = await Event.findByPk(id, {
      include: [
        {
          model: User,
          as: "organizer",
          attributes: ["id", "name", "email"],
        },
        {
          model: Art,
          as: "artworks",
          attributes: ["id", "title", "imageUrl", "userId"],
        },
      ],
    });

    if (!event) {
      return res.status(404).json({ message: "event tidak ditemukan" });
    }

    return res.status(200).json(event);
  } catch (error) {
    return res.status(500).json({
      message: "gagal mengambil data event",
      errorDetail: error.message,
    });
  }
};

// Update event
export const updateEvent = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const event = await Event.findByPk(id);

    if (!event) {
      return res.status(404).json({ message: "event tidak ditemukan" });
    }

    if (event.UserId !== userId) {
      return res.status(403).json({
        message: "hanya penyelenggara yang dapat mengubah event ini",
      });
    }

    const updated = await event.update(req.body);

    return res
      .status(200)
      .json({ message: "event berhasil diperbarui", event: updated });
  } catch (error) {
    return res.status(500).json({
      message: "gagal memperbarui event",
      errorDetail: error.message,
    });
  }
};

// Delete event
export const deleteEvent = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const event = await Event.findByPk(id);

    if (!event) {
      return res.status(404).json({ message: "event tidak ditemukan" });
    }

    if (event.UserId !== userId) {
      return res.status(403).json({
        message: "hanya penyelenggara yang dapat menghapus event ini",
      });
    }

    await event.destroy();

    return res.status(200).json({ message: "event berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({
      message: "gagal menghapus event",
      errorDetail: error.message,
    });
  }
};

// Daftar ke event
export const registerToEvent = async (req, res) => {
  const userId = req.userId;
  const { id } = req.params; // EventId

  try {
    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ message: "event tidak ditemukan" });
    }

    const [registration, created] = await EventRegistration.findOrCreate({
      where: { UserId: userId, EventId: id },
      defaults: { UserId: userId, EventId: id },
    });

    if (!created) {
      return res
        .status(200)
        .json({ message: "kamu sudah terdaftar di event ini" });
    }

    return res
      .status(201)
      .json({ message: "berhasil mendaftar ke event", registration });
  } catch (error) {
    return res.status(500).json({
      message: "gagal mendaftar ke event",
      errorDetail: error.message,
    });
  }
};

// Batalkan pendaftaran event
export const unregisterFromEvent = async (req, res) => {
  const userId = req.userId;
  const { id } = req.params; // EventId

  try {
    const registration = await EventRegistration.findOne({
      where: { UserId: userId, EventId: id },
    });

    if (!registration) {
      return res
        .status(404)
        .json({ message: "kamu belum terdaftar di event ini" });
    }

    await registration.destroy();
    return res
      .status(200)
      .json({ message: "berhasil membatalkan pendaftaran event" });
  } catch (error) {
    return res.status(500).json({
      message: "gagal membatalkan pendaftaran event",
      errorDetail: error.message,
    });
  }
};

// Lihat daftar peserta event (organizer/admin bisa pakai ini)
export const getEventRegistrations = async (req, res) => {
  const { id } = req.params; // EventId
  const requesterId = req.userId;
  const requesterRole = req.userRole;

  try {
    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ message: "event tidak ditemukan" });
    }

    // Hanya admin atau organizer event yang boleh melihat daftar peserta
    if (requesterRole !== "admin" && event.UserId !== requesterId) {
      return res.status(403).json({
        message:
          "hanya admin atau penyelenggara event yang boleh melihat pendaftaran",
      });
    }

    const registrations = await EventRegistration.findAll({
      where: { EventId: id },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email"],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json(registrations);
  } catch (error) {
    return res.status(500).json({
      message: "gagal mengambil data pendaftaran event",
      errorDetail: error.message,
    });
  }
};
