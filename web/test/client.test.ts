import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createOrder,
  fetchJson,
  listOrders,
  parseOrder,
  REQUEST_TIMEOUT_MS,
} from "../src/api/client";
import type { Order } from "../src/api/types";
import { orderKeys } from "../src/orders/keys";

const order: Order = {
  id: "e91b55c0-0d34-4a8e-b712-6f3a8c2d90ab",
  reference: "NL-1046",
  customerName: "South Quay",
  destination: "Hamburg",
  item: "Kelp vinegar",
  quantity: 18,
  status: "open",
  createdAt: "2026-12-02T10:00:00.000Z",
};

const draft = {
  customerName: "South Quay",
  destination: "Hamburg",
  item: "Kelp vinegar",
  quantity: 18,
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("order client", () => {
  it("listOrders reads an array of orders", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse([order])));
    await expect(listOrders()).resolves.toEqual([order]);
  });

  it("listOrders fails when the body is an items envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse({ items: [order], total: 1 })),
    );
    await expect(listOrders()).rejects.toThrow("Order list was not in the expected shape");
  });

  it("parseOrder rejects a snake_case customer field", () => {
    const { customerName: _customerName, ...rest } = order;
    expect(() => parseOrder({ ...rest, customer_name: order.customerName })).toThrow(
      "Order was not in the expected shape",
    );
  });

  it("createOrder posts the camelCase contract and reads the created order", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(order, 201));
    vi.stubGlobal("fetch", fetchMock);
    await expect(createOrder(draft)).resolves.toEqual(order);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/orders",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(draft),
      }),
    );
  });

  it("surfaces the server error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({ error: "quantity must be a whole number from 1 to 999" }, 400),
      ),
    );
    await expect(createOrder(draft)).rejects.toThrow("quantity must be a whole number from 1 to 999");
  });

  it("arms an 8000ms timeout when the caller does not supply a signal", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(new AbortController().signal);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse([])));
    await listOrders();
    expect(REQUEST_TIMEOUT_MS).toBe(8000);
    expect(timeout).toHaveBeenCalledWith(8000);
  });

  it("keeps a caller-supplied abort signal", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const controller = new AbortController();
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal("fetch", fetchMock);
    await fetchJson("/api/orders", { signal: controller.signal });
    expect(timeout).not.toHaveBeenCalled();
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.signal).toBe(controller.signal);
  });
});

describe("orderKeys", () => {
  it("detail includes the order id", () => {
    expect(orderKeys.all).toEqual(["orders"]);
    expect(orderKeys.detail(order.id)).toEqual(["orders", order.id]);
  });
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
