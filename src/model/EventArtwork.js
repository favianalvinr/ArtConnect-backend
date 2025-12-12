import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Event from "./Event.js";
import Art from "./Art.js";

const EventArtwork = sequelize.define(
  "EventArtwork",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    EventId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ArtId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "EventArtworks",
    timestamps: true,
  }
);

// Relasi many-to-many Event <-> Art melalui EventArtwork
Event.belongsToMany(Art, {
  through: EventArtwork,
  foreignKey: "EventId",
  otherKey: "ArtId",
  as: "artworks",
});

Art.belongsToMany(Event, {
  through: EventArtwork,
  foreignKey: "ArtId",
  otherKey: "EventId",
  as: "events",
});

export default EventArtwork;
