import type { Order, OrderDraft, OrderStatus } from "./types";

export const REQUEST_TIMEOUT_MS = 8000;

const STATUSES: readonly OrderStatus[] = ["open", "held", "packed"];

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    signal: init?.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await readBody(response);
    const message =
      body && typeof body.error === "string" ? body.error : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function listOrders(): Promise<Order[]> {
  const body = await fetchJson<unknown>("/api/orders");
  if (!Array.isArray(body)) {
    throw new Error("Order list was not in the expected shape");
  }
  return body.map(parseOrder);
}

export async function getOrder(id: string): Promise<Order> {
  return parseOrder(await fetchJson<unknown>(`/api/orders/${id}`));
}

export async function createOrder(draft: OrderDraft): Promise<Order> {
  return parseOrder(
    await fetchJson<unknown>("/api/orders", {
      method: "POST",
      body: JSON.stringify(draft),
    }),
  );
}

export function parseOrder(value: unknown): Order {
  if (!isRecord(value)) {
    throw new Error("Order was not in the expected shape");
  }
  if (
    typeof value.id !== "string" ||
    typeof value.reference !== "string" ||
    typeof value.customerName !== "string" ||
    typeof value.destination !== "string" ||
    typeof value.item !== "string" ||
    typeof value.quantity !== "number" ||
    typeof value.createdAt !== "string" ||
    typeof value.status !== "string" ||
    !STATUSES.includes(value.status as OrderStatus)
  ) {
    throw new Error("Order was not in the expected shape");
  }
  return {
    id: value.id,
    reference: value.reference,
    customerName: value.customerName,
    destination: value.destination,
    item: value.item,
    quantity: value.quantity,
    status: value.status as OrderStatus,
    createdAt: value.createdAt,
  };
}

async function readBody(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await response.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
