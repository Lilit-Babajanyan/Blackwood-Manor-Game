import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";
export const DiscoveredClue = sequelize.define(
  "DiscoveredClue",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "Users", key: "id" },
    },
    clueId: { type: DataTypes.STRING(80), allowNull: false },
    discoveredAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "DiscoveredClues",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["userId", "clueId"],
        name: "discovered_clues_user_clue_unique",
      },
    ],
  },
);
