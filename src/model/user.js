import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true, // password bisa kosong jika user login via google
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "user",
    },
    // googleId: {
    //   type: DataTypes.STRING,
    //   allowNull: true,
    // },
    // authProvider: {
    //   type: DataTypes.STRING,
    //   allowNull: false,
    //   defaultValue: "local",
    // },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    avatar: {
      type: DataTypes.STRING,
      defaultValue: "default_avatar.png",
    },
  },
  {
    timestamps: true, // Otomatis buat createdAt dan updatedAt
  }
);

export default User;
