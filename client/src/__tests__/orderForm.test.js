import { describe, it, expect } from "vitest";
import {
  validateOrderForm,
  estimateShipping,
  tomorrowISO
} from "../utils/orderForm";

const now = new Date(2026, 11, 10);

const good = {
  customerName: "Aisha",
  email: "aisha@example.com",
  phoneCountryCode: "+968",
  phoneNumber: "91234567",
  address: "Muscat 123",
  deliveryDate: "2026-12-12",
  cartCount: 2
};

describe("order form validation", () => {
  it("accepts a valid order", () => {
    expect(validateOrderForm(good, now)).toEqual([]);
  });

  it("rejects a delivery date in the past or today", () => {
    expect(tomorrowISO(now)).toBe("2026-12-11");

    expect(
      validateOrderForm({ ...good, deliveryDate: "2026-12-01" }, now)
    ).toContain("Delivery date must be in the future");

    expect(
      validateOrderForm({ ...good, deliveryDate: "2026-12-10" }, now)
    ).toContain("Delivery date must be in the future");
  });

  it("rejects an empty cart, a short name and a missing address", () => {
    const errors = validateOrderForm({
      ...good,
      cartCount: 0,
      customerName: "Al",
      address: ""
    }, now);

    expect(errors).toContain("Your cart is empty");
    expect(errors).toContain("Name must be at least 3 characters");
    expect(errors).toContain("Address must be at least 5 characters");
  });

  it("estimates shipping: free for pickup or 50 OMR and over, otherwise 2 OMR", () => {
    expect(estimateShipping(30, "home")).toBe(2);
    expect(estimateShipping(30, "pickup")).toBe(0);
    expect(estimateShipping(50, "home")).toBe(0);
  });
});
