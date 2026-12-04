import { createServer } from "node:http";
import { createApp } from "./app.js";
import { sequelize } from "./config/database.js";
import { signingSecret } from "./config/env.js";
signingSecret();
await sequelize.authenticate();
const port = Number(process.env.PORT || 5000);
const host = process.env.HOST || "127.0.0.1";
const server = createServer(createApp());
server.once("error", async (error) => {
  console.error(
    error.code === "EADDRINUSE"
      ? `Cannot start Blackwood API: port ${port} is already in use. Stop the existing API or choose another API_PORT.`
      : `Cannot start Blackwood API: ${error.code || error.message}`,
  );
  process.exitCode = 1;
  await sequelize.close();
});
server.listen(port, host, () =>
  console.log(`Blackwood API ready at http://${host}:${port}`),
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => {
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  });
