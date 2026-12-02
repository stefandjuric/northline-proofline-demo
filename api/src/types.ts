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
  status: OrderStatus;
};

export type OrderStore = {
  ping(): Promise<void>;
  list(): Promise<Order[]>;
  find(id: string): Promise<Order | null>;
  create(draft: OrderDraft): Promise<Order>;
};

export type AppConfig = {
  port: number;
  databaseUrl: string;
  poolMax: number;
};
