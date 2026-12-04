import { Sequelize } from "sequelize";
import configs from "./database.cjs";
const config = configs[process.env.NODE_ENV || "development"];
export const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, config)
  : new Sequelize(config.database, config.username, config.password, config);
