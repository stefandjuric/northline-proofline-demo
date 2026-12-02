import type { AppConfig } from "./types.js";

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = Number(env.API_PORT ?? "8080");
  const poolMax = Number(env.PG_POOL_MAX ?? "25");
  return {
    port: Number.isFinite(port) ? port : 8080,
    databaseUrl: env.DATABASE_URL?.trim() ?? "",
    poolMax: Number.isFinite(poolMax) ? poolMax : 25,
  };
}
