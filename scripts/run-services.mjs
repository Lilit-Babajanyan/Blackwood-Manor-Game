import { createServer } from "node:net";
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import { root } from "./local-database.mjs";
const run = promisify(execFile);
export async function setupDatabase(env) {
  await run(process.execPath, [join(root, "src/server/setup-database.js")], {
    cwd: join(root, "src"),
    env,
  });
}
export async function assertPortAvailable(port, label) {
  const value = Number(port);
  if (!Number.isInteger(value) || value < 1 || value > 65535)
    throw new Error(`${label} must be a valid port number.`);
  await new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", (error) =>
      reject(
        new Error(
          error.code === "EADDRINUSE"
            ? `${label} ${value} is already in use. Stop the existing preview or choose another ${label === "API_PORT" ? "API_PORT" : "FRONTEND_PORT"}.`
            : `Cannot use ${label} ${value}: ${error.code}`,
        ),
      ),
    );
    probe.listen(value, "127.0.0.1", () => probe.close(resolve));
  });
}
export async function serve(env) {
  const port = process.env.FRONTEND_PORT || "3002";
  const apiPort = process.env.API_PORT || env.PORT || "5005";
  await assertPortAvailable(port, "FRONTEND_PORT");
  await assertPortAvailable(apiPort, "API_PORT");
  const origin = `http://127.0.0.1:${port}`;
  const runtime = {
    ...env,
    PORT: apiPort,
    HOST: "127.0.0.1",
    BACKEND_URL: `http://127.0.0.1:${apiPort}`,
    TRUSTED_ORIGINS: `${origin},http://localhost:${port}`,
    NEXT_DIST_DIR: ".next-postgres-demo",
  };
  const options = {
    cwd: join(root, "public"),
    env: runtime,
    stdio: "inherit",
    detached: process.platform !== "win32",
  };
  const backend = spawn(
    process.execPath,
    [join(root, "src/server/server.js")],
    { ...options, cwd: join(root, "src") },
  );
  const frontend = spawn(
    process.execPath,
    [
      join(root, "node_modules/next/dist/bin/next"),
      "dev",
      "--webpack",
      "--hostname",
      "127.0.0.1",
      "--port",
      port,
    ],
    options,
  );
  const children = [backend, frontend];
  let stopping = false;
  let stopPromise;
  const exited = (child) =>
    child.exitCode !== null || child.signalCode !== null || !child.pid;
  function stop() {
    if (stopPromise) return stopPromise;
    stopping = true;
    stopPromise = (async () => {
      const exits = children.map((child) =>
        exited(child)
          ? Promise.resolve()
          : new Promise((resolve) => child.once("exit", resolve)),
      );
      for (const child of children) {
        if (exited(child)) continue;
        try {
          if (process.platform === "win32") child.kill("SIGTERM");
          else process.kill(-child.pid, "SIGINT");
        } catch (error) {
          if (error.code !== "ESRCH") throw error;
        }
      }
      await Promise.all(exits);
    })();
    return stopPromise;
  }
  const signal = () => {
    void stop();
  };
  process.once("SIGINT", signal);
  process.once("SIGTERM", signal);
  console.log(`Blackwood Manor: ${origin}`);
  await Promise.race(
    children.map(
      (child) =>
        new Promise((resolve) => {
          child.once("exit", (code) => {
            if (!stopping) {
              console.error(
                `Blackwood ${child === backend ? "API" : "website"} stopped unexpectedly${code === null ? "" : ` (exit ${code})`}.`,
              );
              process.exitCode = code || 1;
            }
            resolve();
          });
          child.once("error", (error) => {
            console.error(error.message);
            process.exitCode = 1;
            resolve();
          });
        }),
    ),
  );
  await stop();
  process.removeListener("SIGINT", signal);
  process.removeListener("SIGTERM", signal);
}
