
const countries = [
  { code: "+968", name: "Oman" },
  { code: "+971", name: "UAE" },
  { code: "+966", name: "Saudi Arabia" },
  { code: "+974", name: "Qatar" },
  { code: "+973", name: "Bahrain" },
  { code: "+965", name: "Kuwait" },
  { code: "+91", name: "India" },
  { code: "+44", name: "UK" },
  { code: "+1", name: "USA" }
];

const getMaxStock = (item) => {
  if (
    item.stock === undefined ||
    item.stock === null ||
    item.stock === ""
  ) {
    return Infinity;
  }

  const stock = Number(item.stock);

  return Number.isFinite(stock) ? stock : Infinity;
};

function Checkout({
  cart = [],
  removeFromCart,
  updateQuantity,
  subtotal,
  shipping,
  total,
  customerName,
  setCustomerName,
  email,
  setEmail,
  phoneCountryCode,
  setPhoneCountryCode,
  phoneNumber,
  setPhoneNumber,
  address,
  setAddress,
  deliveryDate,
  setDeliveryDate,
  deliveryMethod,
  setDeliveryMethod,
  minDate,
  errors = [],
  isSaving,
  orderResult,
  placeOrder
}) {
  return (
    <div className="container">
      <div className="page-title">
        <h1>Checkout</h1>
        <p>Complete your order details below.</p>
      </div>

      {orderResult && (
        <div className="order-success">
          <h3>Order placed successfully!</h3>
          <p>Your order has been submitted.</p>
        </div>
      )}

      {errors && errors.length > 0 && (
        <ul className="form-error-list">
          {errors.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      )}

      <div className="checkout-layout">

        {/* CHECKOUT FORM */}

        <form className="checkout-form" onSubmit={placeOrder}>
          <h2>Customer Information</h2>

          <label>Full Name</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label>Phone Number</label>

          <div className="phone-input-group">
            <select
              value={phoneCountryCode}
              onChange={(e) => setPhoneCountryCode(e.target.value)}
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name} ({country.code})
                </option>
              ))}
            </select>

            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number"
              required
            />
          </div>

          <label>Delivery Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your delivery address"
            required
          />

          <h3 className="checkout-section-title">
            Delivery Information
          </h3>

          <label>Delivery Date</label>
          <input
            type="date"
            value={deliveryDate}
            min={minDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            required
          />

          <label className="radio-label">
            <input
              type="radio"
              name="deliveryMethod"
              value="home"
              checked={deliveryMethod === "home"}
              onChange={(e) => setDeliveryMethod(e.target.value)}
            />
            Home Delivery
          </label>

          <label className="radio-label">
            <input
              type="radio"
              name="deliveryMethod"
              value="pickup"
              checked={deliveryMethod === "pickup"}
              onChange={(e) => setDeliveryMethod(e.target.value)}
            />
            Store Pickup
          </label>

          <button
            type="submit"
            className="primary-button"
            disabled={isSaving || cart.length === 0}
          >
            {isSaving ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        {/* ORDER SUMMARY */}

        <div className="order-summary">
          <h2>Order Summary</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            cart.map((item) => {
              const maxStock = getMaxStock(item);

              return (
                <div className="cart-item" key={item.id}>
                  <div>
                    <h4>{item.name}</h4>

                    <p>
                      OMR {(item.price * item.qty).toFixed(3)}
                    </p>

                    {/* QUANTITY CONTROLS */}

                    <div className="quantity-controls">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.qty - 1)
                        }
                        disabled={item.qty <= 1}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>

                      <span>{item.qty}</span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.qty + 1)
                        }
                        disabled={item.qty >= maxStock}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    {item.qty >= maxStock && maxStock !== Infinity && (
                      <p className="stock-badge">
                        Maximum available stock reached
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              );
            })
          )}

          <div className="order-totals">
            <p>
              Subtotal:
              <strong> OMR {Number(subtotal).toFixed(3)}</strong>
            </p>

            <p>
              Shipping:
              <strong> OMR {Number(shipping).toFixed(3)}</strong>
            </p>

            <hr />

            <p>
              Total:
              <strong> OMR {Number(total).toFixed(3)}</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
