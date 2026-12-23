
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import Products from "../pages/Products";

const products = [
  {
    _id: "1",
    name: "Trail Backpack",
    brand: "Northline",
    price: 18.5,
    image: "x.jpg",
    inStock: true,
    stock: 5
  },
  {
    _id: "2",
    name: "Laptop Sleeve",
    brand: "Voyager",
    price: 9.8,
    image: "y.jpg",
    inStock: false,
    stock: 0
  }
];

afterEach(() => {
  cleanup();
});

function setup(extra = {}) {
  const props = {
    filteredProducts: products,
    isLoading: false,
    isError: false,
    message: "",
    addToCart: vi.fn(),
    sort: "default",
    setSort: vi.fn(),
    brands: ["Northline", "Voyager"],
    selectedBrands: [],
    toggleBrand: vi.fn(),
    inStockOnly: false,
    setInStockOnly: vi.fn(),
    ...extra
  };

  render(<Products {...props} />);
  return props;
}

describe("Products page", () => {
  it("calls toggleBrand when a brand checkbox is clicked", async () => {
    const user = userEvent.setup();
    const props = setup();

    await user.click(screen.getByLabelText("Voyager"));

    expect(props.toggleBrand).toHaveBeenCalledWith("Voyager");
  });

  it("calls setInStockOnly(true) when In stock only is checked", async () => {
    const user = userEvent.setup();
    const props = setup();

    await user.click(screen.getByLabelText("In stock only"));

    expect(props.setInStockOnly).toHaveBeenCalledWith(true);
  });

  it("disables the out-of-stock product button and adds an in-stock product", async () => {
    const user = userEvent.setup();
    const props = setup();

    expect(
      screen.getByRole("button", { name: "Sold out" })
    ).toBeDisabled();

    await user.click(
      screen.getByRole("button", { name: "Add to Cart" })
    );

    expect(props.addToCart).toHaveBeenCalledTimes(1);

    expect(props.addToCart.mock.calls[0][0]).toMatchObject({
      id: "1",
      name: "Trail Backpack"
    });
  });
});