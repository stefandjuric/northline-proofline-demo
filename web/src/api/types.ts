export type OrderStatus = "open" | "held" | "packed";

export type Order = {
  id: string;
  reference: string;
  customerName: string;
  destination: string;
  item: string;
  quantity: number;
  status: OrderStatus;
  createdAt: string;
};

export type OrderDraft = {
  customerName: string;
  destination: string;
  item: string;
  quantity: number;
};
