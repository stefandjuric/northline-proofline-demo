import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";

describe("loadConfig", () => {
  it("rejects a missing DATABASE_URL", () => {
    expect(() => loadConfig({})).toThrow("DATABASE_URL must be a postgres connection URL");
  });

  it("rejects a non-postgres DATABASE_URL", () => {
    expect(() => loadConfig({ DATABASE_URL: "mysql://localhost/northline" })).toThrow(
      "DATABASE_URL must be a postgres connection URL",
    );
  });

  it("uses port 3001 and pool max 5 when those variables are unset", () => {
    const config = loadConfig({ DATABASE_URL: "postgres://northline:northline@db:5432/northline" });
    expect(config).toEqual({
      port: 3001,
      databaseUrl: "postgres://northline:northline@db:5432/northline",
      poolMax: 5,
    });
  });

  it("accepts a postgresql scheme and explicit port and pool", () => {
    const config = loadConfig({
      DATABASE_URL: "postgresql://northline:northline@db:5432/northline",
      PORT: "3001",
      PG_POOL_MAX: "20",
    });
    expect(config.port).toBe(3001);
    expect(config.poolMax).toBe(20);
  });

  it("rejects port 0", () => {
    expect(() =>
      loadConfig({
        DATABASE_URL: "postgres://northline:northline@db:5432/northline",
        PORT: "0",
      }),
    ).toThrow("PORT must be an integer from 1 to 65535");
  });

  it("rejects port 65536", () => {
    expect(() =>
      loadConfig({
        DATABASE_URL: "postgres://northline:northline@db:5432/northline",
        PORT: "65536",
      }),
    ).toThrow("PORT must be an integer from 1 to 65535");
  });

  it("rejects a fractional port", () => {
    expect(() =>
      loadConfig({
        DATABASE_URL: "postgres://northline:northline@db:5432/northline",
        PORT: "3001.5",
      }),
    ).toThrow("PORT must be an integer from 1 to 65535");
  });

  it("rejects a pool max of 0", () => {
    expect(() =>
      loadConfig({
        DATABASE_URL: "postgres://northline:northline@db:5432/northline",
        PG_POOL_MAX: "0",
      }),
    ).toThrow("PG_POOL_MAX must be an integer from 1 to 20");
  });

  it("rejects a pool max above 20", () => {
    expect(() =>
      loadConfig({
        DATABASE_URL: "postgres://northline:northline@db:5432/northline",
        PG_POOL_MAX: "21",
      }),
    ).toThrow("PG_POOL_MAX must be an integer from 1 to 20");
  });
});
