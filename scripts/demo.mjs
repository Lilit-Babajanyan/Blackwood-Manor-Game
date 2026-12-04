import { prepareDatabase } from "./local-database.mjs";
import { setupDatabase, serve } from "./run-services.mjs";
const database = await prepareDatabase();
try {
  await setupDatabase(database.env);
  await serve(database.env);
} finally {
  await database.stop();
}
