// src/routes/eventRoutes.js
import express from "express";
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  registerToEvent,
  unregisterFromEvent,
  getEventRegistrations,
  addArtworkToEvent,
} from "../controllers/eventController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { uploadCloudinary } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// list & detail
router.get("/", getAllEvents);
router.get("/:id", getEventById);

// create/update/delete (butuh auth)
router.post(
  "/",
  authenticateToken,
  uploadCloudinary("imageUrl"),
  createEvent
);
router.put("/:id", authenticateToken, updateEvent);
router.delete("/:id", authenticateToken, deleteEvent);

// registration
router.post("/:id/register", authenticateToken, registerToEvent);
router.delete("/:id/register", authenticateToken, unregisterFromEvent);
router.get("/:id/registrations", authenticateToken, getEventRegistrations);

// tambah karya ke event
router.post("/:id/artworks", authenticateToken, addArtworkToEvent);

export default router;
