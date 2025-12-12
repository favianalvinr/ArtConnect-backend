import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ArtLike = sequelize.define(
  "ArtLike",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ArtId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "ArtLikes",
    timestamps: true,
  }
);

export default ArtLike;
