import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import Checkout from "../pages/Checkout";

const item = {
  id: "1",
  name: "Trail Backpack",
  price: 18.5,
  qty: 2
};

afterEach(() => cleanup());

function setup(extra = {}) {
  const props = {
    cart: [item],
    removeFromCart: vi.fn(),
    subtotal: 37,
    shipping: 2,
    total: 39,
    customerName: "",
    setCustomerName: vi.fn(),
    address: "",
    setAddress: vi.fn(),
    deliveryDate: "",
    setDeliveryDate: vi.fn(),
    deliveryMethod: "home",
    setDeliveryMethod: vi.fn(),
    minDate: "2026-12-21",
    errors: [],
    placeOrder: vi.fn((e) => e.preventDefault()),
    ...extra
  };

  const user = userEvent.setup();
  render(<Checkout {...props} />);

  return { props, user };
}

describe("Checkout page", () => {
  it("shows empty cart message and disables Place Order", () => {
    setup({ cart: [], subtotal: 0, shipping: 0, total: 0 });

    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place Order" })).toBeDisabled();
  });

  it("shows error messages in an alert", () => {
    setup({ errors: ["Only 1 of Trail Backpack left in stock"] });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Only 1 of Trail Backpack left in stock"
    );
  });

  it("switches the delivery method radio and submits the form", async () => {
    const { props, user } = setup();

    const pickup = screen.getByRole("radio", {
      name: /Store Pickup/i
    });

    await user.click(pickup);

    expect(props.setDeliveryMethod).toHaveBeenCalledWith("pickup");

    await user.click(screen.getByRole("button", { name: "Place Order" }));

    expect(props.placeOrder).toHaveBeenCalledTimes(1);
  });
});
