import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { access, mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
const run = promisify(execFile);
const require = createRequire(
  new URL("../src/package.json", import.meta.url),
);
const { Client } = require("pg");
export const root = fileURLToPath(new URL("../", import.meta.url));
export async function prepareDatabase({ test = false } = {}) {
  const local = join(root, ".local");
  const data = join(local, "postgres");
  await mkdir(local, { recursive: true });
  let binary = process.env.PG_BIN;
  if (!binary) {
    for (const path of [
      "/opt/homebrew/opt/postgresql@17/bin",
      "/opt/homebrew/opt/postgresql@16/bin",
      "/usr/local/opt/postgresql@17/bin",
      "/usr/lib/postgresql/17/bin",
      "/usr/lib/postgresql/16/bin",
    ]) {
      try {
        await access(join(path, "initdb"));
        binary = path;
        break;
      } catch {}
    }
  }
  if (!binary)
    throw new Error(
      "PostgreSQL is required. Install PostgreSQL and set PG_BIN to the directory containing initdb and pg_ctl.",
    );
  let settings;
  try {
    settings = JSON.parse(
      await readFile(join(local, "demo-config.json"), "utf8"),
    );
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    settings = {
      password: randomBytes(32).toString("hex"),
      jwtSecret: randomBytes(48).toString("hex"),
    };
    await writeFile(join(local, "demo-config.json"), JSON.stringify(settings), {
      mode: 0o600,
    });
  }
  try {
    await access(join(data, "PG_VERSION"));
  } catch {
    const passwordFile = join(local, "init-password");
    await writeFile(passwordFile, settings.password, { mode: 0o600 });
    try {
      await run(join(binary, "initdb"), [
        "-D",
        data,
        "-U",
        "blackwood",
        "--auth=scram-sha-256",
        "--pwfile",
        passwordFile,
        "--encoding=UTF8",
        "--no-locale",
      ]);
    } finally {
      await unlink(passwordFile);
    }
  }
  let started = false;
  try {
    await run(join(binary, "pg_ctl"), ["-D", data, "status"]);
  } catch {
    await run(join(binary, "pg_ctl"), [
      "-D",
      data,
      "-l",
      join(local, "postgres.log"),
      "-o",
      "-h 127.0.0.1 -p 55432 -k /private/tmp",
      "-w",
      "start",
    ]);
    started = true;
  }
  const database = test ? "blackwood_manor_test" : "blackwood_manor";
  try {
    const client = new Client({
      host: "127.0.0.1",
      port: 55432,
      user: "blackwood",
      password: settings.password,
      database: "postgres",
    });
    await client.connect();
    try {
      const result = await client.query(
        "SELECT 1 FROM pg_database WHERE datname=$1",
        [database],
      );
      if (!result.rowCount) await client.query(`CREATE DATABASE "${database}"`);
    } finally {
      await client.end();
    }
  } catch (error) {
    if (started)
      await run(join(binary, "pg_ctl"), ["-D", data, "-m", "fast", "stop"]);
    throw error;
  }
  return {
    env: {
      ...process.env,
      DB_HOST: "127.0.0.1",
      DB_PORT: "55432",
      DB_NAME: database,
      DB_USER: "blackwood",
      DB_PASSWORD: settings.password,
      JWT_SECRET: settings.jwtSecret,
      DATABASE_URL: "",
      NODE_ENV: test ? "test" : "development",
    },
    async stop() {
      if (started) {
        started = false;
        await run(join(binary, "pg_ctl"), [
          "-D",
          data,
          "-m",
          "fast",
          "-w",
          "stop",
        ]);
      }
    },
  };
}
