import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ArtComment = sequelize.define(
  "ArtComment",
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
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    tableName: "ArtComments",
    timestamps: true,
  }
);

export default ArtComment;
