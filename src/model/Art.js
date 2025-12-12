import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./user.js";
import ArtLike from "./ArtLike.js";

const Art = sequelize.define(
  "Art",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "UserId", // kolom di database bernama "UserId"
      references: {
        model: "Users",
        key: "id",
      },
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: "Artworks", // sesuaikan dengan nama tabel di database.sql
    timestamps: true, // Otomatis buat createdAt dan updatedAt
  }
);

// Relasi User - Art
User.hasMany(Art, { foreignKey: "userId", as: "arts" });
Art.belongsTo(User, { foreignKey: "userId", as: "user" });

// Relasi Art - ArtLike
Art.hasMany(ArtLike, { foreignKey: "ArtId", as: "ArtLikes" });
ArtLike.belongsTo(Art, { foreignKey: "ArtId", as: "art" });

export default Art;
