import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Order, OrderDraft, OrderStore } from "../src/types.js";

const seeded: Order = {
  id: "b7e4d190-2c58-4f6a-8a02-91d4c6e0a773",
  reference: "NL-1043",
  customerName: "Harbor Grain",
  destination: "Rotterdam",
  item: "Rye flour",
  quantity: 40,
  status: "open",
  createdAt: "2026-11-18T14:05:00.000Z",
};

describe("HTTP API", () => {
  let databaseUp = true;
  let orders: Order[];
  let store: OrderStore;

  beforeEach(() => {
    databaseUp = true;
    orders = [seeded];
    store = {
      async ping() {
        if (!databaseUp) {
          throw new Error("connection refused");
        }
      },
      async list() {
        return orders;
      },
      async find(id) {
        return orders.find((order) => order.id === id) ?? null;
      },
      async create(draft: OrderDraft) {
        const created: Order = {
          id: "e91b55c0-0d34-4a8e-b712-6f3a8c2d90ab",
          reference: "NL-1046",
          customerName: draft.customerName,
          destination: draft.destination,
          item: draft.item,
          quantity: draft.quantity,
          status: draft.status,
          createdAt: "2026-12-02T10:00:00.000Z",
        };
        orders = [created, ...orders];
        return created;
      },
    };
  });

  it("GET /health reports ok when the database answers", async () => {
    const response = await request(createApp(store)).get("/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "up" });
  });

  it("GET /health reports unavailable when the database query fails", async () => {
    databaseUp = false;
    const response = await request(createApp(store)).get("/health");
    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: "unavailable", database: "down" });
  });

  it("GET /api/orders returns the store list as a JSON array", async () => {
    const response = await request(createApp(store)).get("/api/orders");
    expect(response.status).toBe(200);
    expect(response.body).toEqual([seeded]);
  });

  it("GET /api/orders/:id returns the matching order", async () => {
    const response = await request(createApp(store)).get(`/api/orders/${seeded.id}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual(seeded);
  });

  it("GET /api/orders/:id returns 404 when the order does not exist", async () => {
    const response = await request(createApp(store)).get(
      "/api/orders/00000000-0000-4000-8000-000000000000",
    );
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Order not found" });
  });

  it("GET /api/orders/:id returns 404 for a non-uuid id", async () => {
    const response = await request(createApp(store)).get("/api/orders/1043");
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Order not found" });
  });

  it("POST /api/orders rejects a missing customer name", async () => {
    const response = await request(createApp(store)).post("/api/orders").send({
      destination: "Rotterdam",
      item: "Rye flour",
      quantity: 40,
    });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "customerName must be a string" });
    expect(orders).toEqual([seeded]);
  });

  it("POST /api/orders rejects a quantity of 0", async () => {
    const response = await request(createApp(store))
      .post("/api/orders")
      .send({ customerName: "Harbor Grain", destination: "Rotterdam", item: "Rye flour", quantity: 0 });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "quantity must be a whole number from 1 to 999" });
  });

  it("POST /api/orders creates an open order and returns it", async () => {
    const response = await request(createApp(store)).post("/api/orders").send({
      customerName: "South Quay",
      destination: "Hamburg",
      item: "Kelp vinegar",
      quantity: 18,
    });
    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: "e91b55c0-0d34-4a8e-b712-6f3a8c2d90ab",
      reference: "NL-1046",
      customerName: "South Quay",
      destination: "Hamburg",
      item: "Kelp vinegar",
      quantity: 18,
      status: "open",
      createdAt: "2026-12-02T10:00:00.000Z",
    });
    const listed = await request(createApp(store)).get("/api/orders");
    expect(listed.body[0].reference).toBe("NL-1046");
  });

  it("POST /api/orders rejects a body that is not JSON", async () => {
    const response = await request(createApp(store))
      .post("/api/orders")
      .set("Content-Type", "application/json")
      .send("{");
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Request body must be JSON" });
  });
});
