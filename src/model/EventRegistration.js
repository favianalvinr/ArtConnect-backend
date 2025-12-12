import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./user.js";
import Event from "./Event.js";

const EventRegistration = sequelize.define(
  "EventRegistration",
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
    EventId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "EventRegistrations",
    timestamps: true,
  }
);

// Relasi User - EventRegistration
User.hasMany(EventRegistration, { foreignKey: "UserId", as: "eventRegistrations" });
EventRegistration.belongsTo(User, { foreignKey: "UserId", as: "user" });

// Relasi Event - EventRegistration
Event.hasMany(EventRegistration, { foreignKey: "EventId", as: "registrations" });
EventRegistration.belongsTo(Event, { foreignKey: "EventId", as: "event" });

export default EventRegistration;
