import type { AppConfig } from "./types.js";

const POSTGRES_URL = /^postgres(ql)?:\/\//i;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const databaseUrl = env.DATABASE_URL?.trim() ?? "";
  if (!POSTGRES_URL.test(databaseUrl)) {
    throw new Error("DATABASE_URL must be a postgres connection URL");
  }

  return {
    port: readInteger(env.PORT, 3001, 1, 65535, "PORT"),
    databaseUrl,
    poolMax: readInteger(env.PG_POOL_MAX, 5, 1, 20, "PG_POOL_MAX"),
  };
}

function readInteger(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number,
  name: string,
): number {
  const value = raw === undefined || raw.trim() === "" ? fallback : Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be an integer from ${min} to ${max}`);
  }
  return value;
}
