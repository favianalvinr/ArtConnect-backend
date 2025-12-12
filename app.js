import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./src/routes/authRoutes.js";
import sequelize from "./src/config/db.js";
import artRoutes from "./src/routes/artRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import eventRoutes from "./src/routes/eventRoutes.js";
import "./src/config/cloudinaryConfig.js";

const app = express();

// Allow local frontend dev servers (common Vite ports) during development
app.use(
  cors({
    origin: [
      "http://localhost:5173", // Vite default dev server (shown in screenshot)
      "http://localhost:5713", // existing allowed origin
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Membaca form data
dotenv.config();
const PORT = process.env.PORT || 3000;

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api/arts", artRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully.");

    // ✅ Sync database schema (create missing tables/columns)
    await sequelize.sync({ alter: true });
    console.log("Database schema synced.");

    app.listen(PORT, () => {
      console.log(`Listen port at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("gagal koneksi ke database", error);
  }
};

startServer();
