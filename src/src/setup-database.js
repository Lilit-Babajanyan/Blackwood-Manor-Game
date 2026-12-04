import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { sequelize } from "./config/database.js";

export async function setupDatabase(transaction) {
  if (!transaction) return sequelize.transaction(setupDatabase);
  const sql = await readFile(
    new URL("../database.sql", import.meta.url),
    "utf8",
  );
  await sequelize.query(
    "SELECT pg_advisory_xact_lock(hashtext('blackwood-database-setup'))",
    { transaction },
  );
  await sequelize.query(sql, { transaction });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    await setupDatabase();
    console.log("Database is ready.");
  } catch (error) {
    console.error(`Database setup failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}
