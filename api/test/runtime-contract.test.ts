import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

function read(relativePath: string): string {
  return readFileSync(resolve(root, relativePath), "utf8");
}

describe("baseline runtime contract", () => {
  it("publishes the API on the same port it is configured to bind", () => {
    const compose = read("docker-compose.yml");
    expect(compose).toContain('PORT: "3001"');
    expect(compose).toContain('"3001:3001"');
    expect(compose).toContain("http://127.0.0.1:3001/health");
    expect(compose).not.toContain("API_PORT");
    expect(compose).not.toContain("healthz");
  });

  it("points the database URL at the compose service and caps the pool at 5", () => {
    const compose = read("docker-compose.yml");
    expect(compose).toContain("postgres://northline:northline@db:5432/northline");
    expect(compose).toContain('PG_POOL_MAX: "5"');
    expect(compose).not.toContain("max_connections");
    expect(compose).not.toContain("max-old-space-size");
  });

  it("proxies the web app to the API health and order routes on port 3001", () => {
    const nginx = read("web/nginx.conf");
    expect(nginx).toContain("proxy_pass http://api:3001;");
    expect(nginx).toContain("proxy_pass http://api:3001/health;");
  });

  it("checks the database from the health route", () => {
    const app = read("api/src/app.ts");
    expect(app).toContain("await store.ping()");
    expect(app).toContain('database: "down"');
  });

  it("keeps the API client on an 8000ms timeout", () => {
    const client = read("web/src/api/client.ts");
    expect(client).toContain("export const REQUEST_TIMEOUT_MS = 8000");
    expect(client).toContain("AbortSignal.timeout(REQUEST_TIMEOUT_MS)");
  });
});
