import { describe, it, expect } from "vitest";
import reducer, { addToCart, removeFromCart, clearCart, selectCartCount, selectSubtotal } from "../features/CartSlice";

const bag = { id: "1", name: "Trail Backpack", price: 18.5, stock: 3, inStock: true };
const sleeve = { id: "2", name: "Laptop Sleeve", price: 9.8, stock: 0, inStock: false };
const start = { items: [] };

describe("cart slice", () => {
  it("adds the same product twice as ONE line with quantity 2", () => {
    let state = reducer(start, addToCart(bag));
    state = reducer(state, addToCart(bag));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].qty).toBe(2);
  });

  it("never lets the quantity go above the available stock", () => {
    let state = start;
    for (let i = 0; i < 5; i++) state = reducer(state, addToCart(bag)); // stock is 3
    expect(state.items[0].qty).toBe(3);
  });

  it("ignores out-of-stock products", () => {
    const state = reducer(start, addToCart(sleeve));
    expect(state.items).toHaveLength(0);
  });

  it("calculates the item count and subtotal, and can remove and clear items", () => {
    let state = reducer(start, addToCart(bag));
    state = reducer(state, addToCart(bag));
    const root = { cart: state };
    expect(selectCartCount(root)).toBe(2);
    expect(selectSubtotal(root)).toBeCloseTo(37, 3);

    expect(reducer(state, removeFromCart("1")).items).toHaveLength(0);
    expect(reducer(state, clearCart()).items).toHaveLength(0);
  });
});
