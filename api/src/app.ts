import express, { type ErrorRequestHandler } from "express";
import { isUuid, OrderInputError, parseOrderDraft } from "./orders.js";
import type { OrderStore } from "./types.js";

export function createApp(store: OrderStore) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "20kb" }));

  app.get("/health", (_request, response) => {
    response.status(200).json({ status: "ok" });
  });

  app.get("/api/orders", async (_request, response, next) => {
    try {
      const items = await store.list();
      response.json({ items, total: items.length });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/orders/:id", async (request, response, next) => {
    try {
      if (!isUuid(request.params.id)) {
        response.status(404).json({ error: "Order not found" });
        return;
      }
      const order = await store.find(request.params.id);
      if (!order) {
        response.status(404).json({ error: "Order not found" });
        return;
      }
      response.json(order);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/orders", async (request, response, next) => {
    try {
      const draft = parseOrderDraft(request.body);
      const order = await store.create(draft);
      response.status(200).json({
        id: order.id,
        reference: order.reference,
        customer_name: order.customerName,
        destination: order.destination,
        item: order.item,
        quantity: order.quantity,
        status: order.status,
        created_at: order.createdAt,
      });
    } catch (error) {
      if (error instanceof OrderInputError) {
        response.status(400).json({ error: error.message });
        return;
      }
      next(error);
    }
  });

  const invalidJson: ErrorRequestHandler = (error, _request, response, next) => {
    if (error instanceof SyntaxError && "body" in error) {
      response.status(400).json({ error: "Request body must be JSON" });
      return;
    }
    next(error);
  };
  app.use(invalidJson);

  return app;
}
