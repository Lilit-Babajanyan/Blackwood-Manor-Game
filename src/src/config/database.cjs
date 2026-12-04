const path = require("node:path");
require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
  quiet: true,
});
const config = {
  dialect: "postgres",
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "blackwood_manor",
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
  logging: false,
  pool: { max: 5, min: 0, idle: 10000 },
  ...(process.env.DATABASE_URL ? { use_env_variable: "DATABASE_URL" } : {}),
  ...(process.env.DB_SSL === "true"
    ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: true } } }
    : {}),
};
module.exports = { development: config, test: config, production: config };
