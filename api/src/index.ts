import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { createPool, createPostgresStore } from "./postgres.js";

const config = loadConfig();
const pool = createPool(config.databaseUrl, config.poolMax);
const app = createApp(createPostgresStore(pool));

const server = app.listen(config.port, "0.0.0.0", () => {
  console.log(`api listening on ${config.port}`);
});

async function shutdown() {
  server.close();
  await pool.end();
}

process.on("SIGTERM", () => {
  void shutdown();
});
process.on("SIGINT", () => {
  void shutdown();
});
