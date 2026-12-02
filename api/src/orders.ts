import type { Order, OrderDraft, OrderStatus } from "./types.js";

const STATUSES: readonly OrderStatus[] = ["open", "held", "packed"];
const TEXT_LIMIT = 80;

export function parseOrderDraft(body: unknown): OrderDraft {
  if (!isRecord(body)) {
    throw new OrderInputError("Request body must be a JSON object");
  }

  return {
    customerName: readText(body.customerName, "customerName"),
    destination: readText(body.destination, "destination"),
    item: readText(body.item, "item"),
    quantity: readQuantity(body.quantity),
    status: body.status === undefined ? "open" : readStatus(body.status),
  };
}

export class OrderInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderInputError";
  }
}

function readText(value: unknown, name: string): string {
  if (typeof value !== "string") {
    throw new OrderInputError(`${name} must be a string`);
  }
  const trimmed = value.trim();
  if (trimmed.length < 1 || trimmed.length > TEXT_LIMIT) {
    throw new OrderInputError(`${name} must be 1 to ${TEXT_LIMIT} characters`);
  }
  return trimmed;
}

function readQuantity(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 999) {
    throw new OrderInputError("quantity must be a whole number from 1 to 999");
  }
  return value;
}

function readStatus(value: unknown): OrderStatus {
  if (typeof value !== "string" || !STATUSES.includes(value as OrderStatus)) {
    throw new OrderInputError("status must be open, held, or packed");
  }
  return value as OrderStatus;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function sortOrdersNewestFirst(orders: readonly Order[]): Order[] {
  return [...orders].sort((left, right) => {
    const byTime = right.createdAt.localeCompare(left.createdAt);
    return byTime === 0 ? right.reference.localeCompare(left.reference) : byTime;
  });
}
