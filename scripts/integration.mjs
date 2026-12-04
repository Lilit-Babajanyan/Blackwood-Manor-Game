import { spawn } from "node:child_process";
import { join } from "node:path";
import { prepareDatabase, root } from "./local-database.mjs";
import { setupDatabase } from "./run-services.mjs";
const database = await prepareDatabase({ test: true });
try {
  await setupDatabase(database.env);
  const child = spawn(
    process.execPath,
    ["--test", "--test-concurrency=1", "tests/api.test.js"],
    { cwd: join(root, "src"), env: database.env, stdio: "inherit" },
  );
  process.exitCode = await new Promise((resolve, reject) => {
    child.once("exit", (code) => resolve(code ?? 1));
    child.once("error", reject);
  });
} finally {
  await database.stop();
}
