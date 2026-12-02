import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { CreateOrderPage, validate } from "../src/pages/CreateOrderPage";

vi.mock("../src/api/client", () => ({
  createOrder: vi.fn(),
}));

describe("validate", () => {
  it("requires a customer name before the other fields", () => {
    expect(
      validate({ customerName: "  ", destination: "", item: "", quantity: 1 }),
    ).toBe("Enter a customer name");
  });

  it("rejects a quantity of 0", () => {
    expect(
      validate({
        customerName: "Harbor Grain",
        destination: "Rotterdam",
        item: "Rye flour",
        quantity: 0,
      }),
    ).toBe("Enter a quantity from 1 to 999");
  });

  it("rejects a quantity of 1000", () => {
    expect(
      validate({
        customerName: "Harbor Grain",
        destination: "Rotterdam",
        item: "Rye flour",
        quantity: 1000,
      }),
    ).toBe("Enter a quantity from 1 to 999");
  });

  it("accepts a complete draft", () => {
    expect(
      validate({
        customerName: "Harbor Grain",
        destination: "Rotterdam",
        item: "Rye flour",
        quantity: 40,
      }),
    ).toBeNull();
  });
});

describe("CreateOrderPage", () => {
  it("does not submit when the customer name is blank", async () => {
    const { createOrder } = await import("../src/api/client");
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Record order" }));
    expect(screen.getByRole("alert").textContent).toBe("Enter a customer name");
    expect(createOrder).not.toHaveBeenCalled();
  });
});

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    );
  }
  return render(<CreateOrderPage />, { wrapper: Wrapper });
}
