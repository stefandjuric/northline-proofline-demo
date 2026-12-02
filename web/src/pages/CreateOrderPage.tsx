import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { OrderDraft } from "../api/types";
import { useCreateOrder } from "../orders/queries";

type FieldName = keyof OrderDraft;

const empty: OrderDraft = {
  customerName: "",
  destination: "",
  item: "",
  quantity: 1,
};

export function CreateOrderPage() {
  const navigate = useNavigate();
  const create = useCreateOrder();
  const [draft, setDraft] = useState<OrderDraft>(empty);
  const [fieldError, setFieldError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validate(draft);
    if (problem) {
      setFieldError(problem);
      return;
    }
    setFieldError(null);
    create.mutate(
      {
        customerName: draft.customerName.trim(),
        destination: draft.destination.trim(),
        item: draft.item.trim(),
        quantity: draft.quantity,
      },
      {
        onSuccess: (order) => {
          navigate(`/orders/${order.id}`);
        },
      },
    );
  }

  return (
    <section className="sheet">
      <div className="sheet-head">
        <h1>Record an order</h1>
      </div>
      <form onSubmit={onSubmit} noValidate>
        <Field
          label="Customer"
          name="customerName"
          value={draft.customerName}
          onChange={(value) => setDraft({ ...draft, customerName: value })}
        />
        <Field
          label="Destination"
          name="destination"
          value={draft.destination}
          onChange={(value) => setDraft({ ...draft, destination: value })}
        />
        <Field
          label="Item"
          name="item"
          value={draft.item}
          onChange={(value) => setDraft({ ...draft, item: value })}
        />
        <label className="field">
          <span>Quantity</span>
          <input
            name="quantity"
            type="number"
            min={1}
            max={999}
            step={1}
            value={draft.quantity}
            onChange={(event) =>
              setDraft({ ...draft, quantity: event.currentTarget.valueAsNumber })
            }
          />
        </label>
        {fieldError ? (
          <p className="form-error" role="alert">
            {fieldError}
          </p>
        ) : null}
        {create.isError ? (
          <p className="form-error" role="alert">
            {create.error.message}
          </p>
        ) : null}
        <button className="action" type="submit" disabled={create.isPending}>
          {create.isPending ? "Recording order" : "Record order"}
        </button>
      </form>
    </section>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: FieldName;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} value={value} maxLength={80} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function validate(draft: OrderDraft): string | null {
  if (draft.customerName.trim().length < 1) {
    return "Enter a customer name";
  }
  if (draft.destination.trim().length < 1) {
    return "Enter a destination";
  }
  if (draft.item.trim().length < 1) {
    return "Enter an item";
  }
  if (!Number.isInteger(draft.quantity) || draft.quantity < 1 || draft.quantity > 999) {
    return "Enter a quantity from 1 to 999";
  }
  return null;
}
