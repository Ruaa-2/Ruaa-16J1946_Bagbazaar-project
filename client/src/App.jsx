
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getProducts } from "./features/ProductSlice";
import OwnerLogin from "./pages/OwnerLogin";

import {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  selectCartItems,
  selectCartCount,
  selectSubtotal
} from "./features/CartSlice";

import { placeOrder, resetOrderStatus } from "./features/OrderSlice";
import { filterProducts } from "./utils/filterProducts";
import {
  estimateShipping,
  validateOrderForm,
  tomorrowISO
} from "./utils/orderForm";

import "./App.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Checkout from "./pages/Checkout";
import ManageProducts from "./pages/ManageProducts";
import Stores from "./pages/Stores";
import About from "./pages/About";

function App() {
  const dispatch = useDispatch();

  const {
    products,
    isLoading,
    isError,
    message
  } = useSelector((state) => state.products);

  const cart = useSelector(selectCartItems);
  const cartCount = useSelector(selectCartCount);
  const subtotal = useSelector(selectSubtotal);

  const order = useSelector((state) => state.orders);

  const [page, setPage] = useState("home");

  const [ownerLoggedIn, setOwnerLoggedIn] = useState(
    Boolean(localStorage.getItem("ownerToken"))
  );

  const [search, setSearch] = useState("");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState("default");

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+968");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("home");

  const [formErrors, setFormErrors] = useState([]);

  // Fetch products when the application loads
  useEffect(() => {
    dispatch(getProducts());
  }, [dispatch]);

  // Get available brands
  const brands = [...new Set(products.map((product) => product.brand))].sort();

  // Select or unselect a brand
  function toggleBrand(brand) {
    setSelectedBrands((oldBrands) =>
      oldBrands.includes(brand)
        ? oldBrands.filter((item) => item !== brand)
        : [...oldBrands, brand]
    );
  }

  // Filter products
  const filteredProducts = filterProducts(products, {
    search,
    brands: selectedBrands,
    inStockOnly,
    sort
  });

  // Calculate shipping and total
  const shipping = estimateShipping(subtotal, deliveryMethod);
  const total = subtotal + shipping;

  // Update cart quantity
  function handleUpdateQuantity(id, quantity) {
    dispatch(updateQuantity({ id, quantity }));
  }

  // Place order
  async function handlePlaceOrder(e) {
    e.preventDefault();

    dispatch(resetOrderStatus());

    const errors = validateOrderForm({
      customerName,
      email,
      phoneCountryCode,
      phoneNumber,
      address,
      deliveryDate,
      cartCount
    });

    setFormErrors(errors);

    if (errors.length > 0) {
      return;
    }

    const result = await dispatch(
      placeOrder({
        customerName,
        email,
        phoneCountryCode,
        phoneNumber,
        address,
        deliveryMethod,
        deliveryDate,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.qty
        }))
      })
    );

    if (placeOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      dispatch(getProducts());

      setCustomerName("");
      setEmail("");
      setPhoneCountryCode("+968");
      setPhoneNumber("");
      setAddress("");
      setDeliveryDate("");
      setDeliveryMethod("home");
    }
  }

  return (
    <div className="app">
      <Navbar
        page={page}
        setPage={setPage}
        search={search}
        setSearch={setSearch}
        cartCount={cartCount}
      />

      {page === "home" && (
        <Home
          products={products}
          isLoading={isLoading}
          isError={isError}
          message={message}
          addToCart={(product) => dispatch(addToCart(product))}
          setPage={setPage}
        />
      )}

      {page === "listing" && (
        <Products
          filteredProducts={filteredProducts}
          isLoading={isLoading}
          isError={isError}
          message={message}
          addToCart={(product) => dispatch(addToCart(product))}
          sort={sort}
          setSort={setSort}
          brands={brands}
          selectedBrands={selectedBrands}
          toggleBrand={toggleBrand}
          inStockOnly={inStockOnly}
          setInStockOnly={setInStockOnly}
        />
      )}

      {page === "checkout" && (
        <Checkout
          cart={cart}
          removeFromCart={(id) => dispatch(removeFromCart(id))}
          updateQuantity={handleUpdateQuantity}
          subtotal={subtotal}
          shipping={shipping}
          total={total}
          customerName={customerName}
          setCustomerName={setCustomerName}
          email={email}
          setEmail={setEmail}
          phoneCountryCode={phoneCountryCode}
          setPhoneCountryCode={setPhoneCountryCode}
          phoneNumber={phoneNumber}
          setPhoneNumber={setPhoneNumber}
          address={address}
          setAddress={setAddress}
          deliveryDate={deliveryDate}
          setDeliveryDate={setDeliveryDate}
          deliveryMethod={deliveryMethod}
          setDeliveryMethod={setDeliveryMethod}
          minDate={tomorrowISO()}
          errors={formErrors.length > 0 ? formErrors : order.errors}
          isSaving={order.isSaving}
          orderResult={order.lastOrder}
          placeOrder={handlePlaceOrder}
        />
      )}

      {page === "ownerLogin" && (
        <OwnerLogin
          onLogin={() => {
            setOwnerLoggedIn(true);
            setPage("manage");
          }}
        />
      )}

      {page === "manage" && ownerLoggedIn && <ManageProducts />}

      {page === "stores" && <Stores />}

      {page === "about" && <About />}

      <Footer />
    </div>
  );
}

export default App;
