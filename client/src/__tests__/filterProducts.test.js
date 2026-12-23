import { describe, it, expect } from "vitest";
import { filterProducts } from "../utils/filterProducts";

const products = [
  { _id: "1", name: "Trail Backpack 30L", brand: "Northline", price: 18.5, inStock: true },
  { _id: "2", name: "Cabin Suitcase", brand: "Voyager", price: 42, inStock: true },
  { _id: "3", name: "Laptop Sleeve", brand: "Voyager", price: 9.8, inStock: false }
];

describe("filterProducts", () => {
  it("keeps only the selected brands (checkbox filter)", () => {
    const result = filterProducts(products, { brands: ["Voyager"] });
    expect(result.map(p => p._id)).toEqual(["2", "3"]);
  });

  it("hides out-of-stock products when 'In stock only' is on", () => {
    const result = filterProducts(products, { inStockOnly: true });
    expect(result.map(p => p._id)).toEqual(["1", "2"]);
  });

  it("searches by name ignoring upper/lower case, and returns nothing for no match", () => {
    expect(filterProducts(products, { search: "BACKPACK" })).toHaveLength(1);
    expect(filterProducts(products, { search: "zzz" })).toEqual([]);
  });

  it("sorts by price low to high", () => {
    const result = filterProducts(products, { sort: "low" });
    expect(result.map(p => p.price)).toEqual([9.8, 18.5, 42]);
  });
});
