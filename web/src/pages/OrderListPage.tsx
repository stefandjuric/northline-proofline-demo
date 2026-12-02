import { Link } from "react-router-dom";
import type { Order, OrderStatus } from "../api/types";
import { useOrders } from "../orders/queries";

const statusLabel: Record<OrderStatus, string> = {
  open: "Open",
  held: "Held",
  packed: "Packed",
};

export function OrderListPage() {
  const orders = useOrders();

  return (
    <section className="sheet">
      <div className="sheet-head">
        <h1>Open book</h1>
        <Link className="action" to="/orders/new">
          Record an order
        </Link>
      </div>
      {orders.isPending ? <p className="status-line">Loading orders</p> : null}
      {orders.isError ? (
        <div className="banner" role="alert">
          <p>{orders.error.message}</p>
          <button type="button" onClick={() => void orders.refetch()}>
            Try again
          </button>
        </div>
      ) : null}
      {orders.data && orders.data.length === 0 ? (
        <p className="status-line">
          No orders yet. <Link to="/orders/new">Record the first one</Link>.
        </p>
      ) : null}
      {orders.data && orders.data.length > 0 ? (
        <table>
          <caption>Orders in the book, newest first</caption>
          <thead>
            <tr>
              <th scope="col">Reference</th>
              <th scope="col">Customer</th>
              <th scope="col">Destination</th>
              <th scope="col">Item</th>
              <th scope="col">Quantity</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.data.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </tbody>
        </table>
      ) : null}
    </section>
  );
}

function OrderRow({ order }: { order: Order }) {
  return (
    <tr>
      <td>
        <Link className="reference" to={`/orders/${order.id}`}>
          {order.reference}
        </Link>
      </td>
      <td>{order.customerName}</td>
      <td>{order.destination}</td>
      <td>{order.item}</td>
      <td className="number">{order.quantity}</td>
      <td>
        <span className={`stamp stamp-${order.status}`}>{statusLabel[order.status]}</span>
      </td>
    </tr>
  );
}
