import { describe, expect, it } from "vitest";
import { isUuid, parseOrderDraft, sortOrdersNewestFirst } from "../src/orders.js";
import { mapOrderRow } from "../src/postgres.js";
import type { Order } from "../src/types.js";

const validBody = {
  customerName: "Harbor Grain",
  destination: "Rotterdam",
  item: "Rye flour",
  quantity: 40,
};

describe("parseOrderDraft", () => {
  it("defaults status to open", () => {
    expect(parseOrderDraft(validBody)).toEqual({ ...validBody, status: "open" });
  });

  it("trims text fields and keeps an explicit held status", () => {
    expect(
      parseOrderDraft({
        customerName: "  Lumen Pantry  ",
        destination: " Oslo ",
        item: " Cloudberry jam ",
        quantity: 8,
        status: "held",
      }),
    ).toEqual({
      customerName: "Lumen Pantry",
      destination: "Oslo",
      item: "Cloudberry jam",
      quantity: 8,
      status: "held",
    });
  });

  it("rejects a missing customer name", () => {
    const { customerName: _customerName, ...rest } = validBody;
    expect(() => parseOrderDraft(rest)).toThrow("customerName must be a string");
  });

  it("rejects a blank destination", () => {
    expect(() => parseOrderDraft({ ...validBody, destination: "   " })).toThrow(
      "destination must be 1 to 80 characters",
    );
  });

  it("rejects an item longer than 80 characters", () => {
    expect(() => parseOrderDraft({ ...validBody, item: "a".repeat(81) })).toThrow(
      "item must be 1 to 80 characters",
    );
  });

  it("rejects a quantity of 0", () => {
    expect(() => parseOrderDraft({ ...validBody, quantity: 0 })).toThrow(
      "quantity must be a whole number from 1 to 999",
    );
  });

  it("rejects a quantity of 1000", () => {
    expect(() => parseOrderDraft({ ...validBody, quantity: 1000 })).toThrow(
      "quantity must be a whole number from 1 to 999",
    );
  });

  it("rejects a numeric quantity sent as a string", () => {
    expect(() => parseOrderDraft({ ...validBody, quantity: "40" })).toThrow(
      "quantity must be a whole number from 1 to 999",
    );
  });

  it("rejects an unknown status", () => {
    expect(() => parseOrderDraft({ ...validBody, status: "shipped" })).toThrow(
      "status must be open, held, or packed",
    );
  });

  it("rejects an array body", () => {
    expect(() => parseOrderDraft([validBody])).toThrow("Request body must be a JSON object");
  });
});

describe("isUuid", () => {
  it("accepts a lowercase order id", () => {
    expect(isUuid("6a1c0e2a-7b44-4d1e-9c31-0a5f2b8d4e11")).toBe(true);
  });

  it("rejects a short id", () => {
    expect(isUuid("1042")).toBe(false);
  });
});

describe("sortOrdersNewestFirst", () => {
  it("orders by created time and then by reference", () => {
    const older: Order = order("NL-1042", "2026-11-02T09:15:00.000Z");
    const sameTimeLower: Order = order("NL-1044", "2026-11-18T14:05:00.000Z");
    const sameTimeHigher: Order = order("NL-1045", "2026-11-18T14:05:00.000Z");
    expect(sortOrdersNewestFirst([older, sameTimeLower, sameTimeHigher]).map((item) => item.reference)).toEqual([
      "NL-1045",
      "NL-1044",
      "NL-1042",
    ]);
  });
});

describe("mapOrderRow", () => {
  it("maps database columns to the camelCase order contract", () => {
    const mapped = mapOrderRow({
      id: "6a1c0e2a-7b44-4d1e-9c31-0a5f2b8d4e11",
      reference: "NL-1042",
      customer_name: "Cedar & Rye",
      destination: "Gothenburg",
      item: "Smoked salt",
      quantity: 12,
      status: "packed",
      created_at: new Date("2026-11-02T09:15:00.000Z"),
    });
    expect(mapped).toEqual({
      id: "6a1c0e2a-7b44-4d1e-9c31-0a5f2b8d4e11",
      reference: "NL-1042",
      customerName: "Cedar & Rye",
      destination: "Gothenburg",
      item: "Smoked salt",
      quantity: 12,
      status: "packed",
      createdAt: "2026-11-02T09:15:00.000Z",
    });
  });
});

function order(reference: string, createdAt: string): Order {
  return {
    id: "6a1c0e2a-7b44-4d1e-9c31-0a5f2b8d4e11",
    reference,
    customerName: "Cedar & Rye",
    destination: "Gothenburg",
    item: "Smoked salt",
    quantity: 12,
    status: "open",
    createdAt,
  };
}
