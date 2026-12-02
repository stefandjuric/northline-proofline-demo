import { Pool, type QueryResultRow } from "pg";
import type { Order, OrderDraft, OrderStatus, OrderStore } from "./types.js";

type OrderRow = QueryResultRow & {
  id: string;
  reference: string;
  customer_name: string;
  destination: string;
  item: string;
  quantity: number;
  status: OrderStatus;
  created_at: Date | string;
};

const ORDER_COLUMNS = `
  id,
  reference,
  customer_name,
  destination,
  item,
  quantity,
  status,
  created_at
`;

export function createPostgresStore(pool: Pool): OrderStore {
  return {
    async ping() {
      await pool.query("SELECT 1");
    },
    async list() {
      const result = await pool.query<OrderRow>(
        `SELECT ${ORDER_COLUMNS} FROM orders ORDER BY created_at DESC, reference DESC`,
      );
      return result.rows.map(mapOrderRow);
    },
    async find(id) {
      const result = await pool.query<OrderRow>(
        `SELECT ${ORDER_COLUMNS} FROM orders WHERE id = $1`,
        [id],
      );
      const row = result.rows[0];
      return row ? mapOrderRow(row) : null;
    },
    async create(draft) {
      const result = await pool.query<OrderRow>(
        `INSERT INTO orders (
           id, reference, customer_name, destination, item, quantity, status, created_at
         ) VALUES (
           gen_random_uuid(),
           'NL-' || nextval('order_reference_seq'),
           $1, $2, $3, $4, $5, now()
         )
         RETURNING ${ORDER_COLUMNS}`,
        [draft.customerName, draft.destination, draft.item, draft.quantity, draft.status],
      );
      const row = result.rows[0];
      if (!row) {
        throw new Error("Insert returned no order");
      }
      return mapOrderRow(row);
    },
  };
}

export function createPool(databaseUrl: string, poolMax: number): Pool {
  // Compose publishes Postgres to the host, so connect there instead of the service name.
  const connectionString = databaseUrl.replace("@db:", "@127.0.0.1:");
  return new Pool({
    connectionString,
    max: poolMax,
  });
}

export function mapOrderRow(row: OrderRow): Order {
  const createdAt = row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at);
  return {
    id: row.id,
    reference: row.reference,
    customerName: row.customer_name,
    destination: row.destination,
    item: row.item,
    quantity: row.quantity,
    status: row.status,
    createdAt,
  };
}

export type { OrderDraft };
