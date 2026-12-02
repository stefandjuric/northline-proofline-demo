import { Link, useParams } from "react-router-dom";
import type { OrderStatus } from "../api/types";
import { useOrder } from "../orders/queries";

const statusLabel: Record<OrderStatus, string> = {
  open: "Open",
  held: "Held",
  packed: "Packed",
};

export function OrderDetailPage() {
  const { id = "" } = useParams();
  const order = useOrder(id);

  return (
    <section className="sheet">
      <p className="back">
        <Link to="/">Back to the book</Link>
      </p>
      {order.isPending ? <p className="status-line">Loading order</p> : null}
      {order.isError ? (
        <div className="banner" role="alert">
          <p>{order.error.message}</p>
          <button type="button" onClick={() => void order.refetch()}>
            Try again
          </button>
        </div>
      ) : null}
      {order.data ? (
        <article>
          <header className="bill">
            <p className="bill-kicker">Order</p>
            <h1>{order.data.reference}</h1>
            <span className={`stamp stamp-${order.data.status}`}>{statusLabel[order.data.status]}</span>
          </header>
          <dl>
            <div>
              <dt>Customer</dt>
              <dd>{order.data.customerName}</dd>
            </div>
            <div>
              <dt>Destination</dt>
              <dd>{order.data.destination}</dd>
            </div>
            <div>
              <dt>Item</dt>
              <dd>{order.data.item}</dd>
            </div>
            <div>
              <dt>Quantity</dt>
              <dd>{order.data.quantity}</dd>
            </div>
            <div>
              <dt>Recorded</dt>
              <dd>{formatRecorded(order.data.createdAt)}</dd>
            </div>
          </dl>
        </article>
      ) : null}
    </section>
  );
}

function formatRecorded(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}
