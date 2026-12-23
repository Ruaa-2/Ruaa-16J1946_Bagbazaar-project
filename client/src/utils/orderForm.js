// Quick checks in the browser so the user gets instant feedback.
// The SERVER repeats and enforces all of these rules (client checks alone are not enough).

export const SHIPPING_FEE = 2;
export const FREE_SHIPPING_MIN = 50;

// Local date of tomorrow as YYYY-MM-DD (the earliest allowed delivery date).
export function tomorrowISO(now = new Date()) {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
}

// Estimate shown in the order summary. The real shipping fee is calculated by the server.
export function estimateShipping(subtotal, deliveryMethod) {
    if (subtotal <= 0 || deliveryMethod === "pickup") return 0;
    return subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
}

export function validateOrderForm(
  {
    customerName,
    email,
    phoneCountryCode,
    phoneNumber,
    address,
    deliveryDate,
    cartCount
  },
  now = new Date()
) {

  const errors = [];

  if (cartCount === 0) {
    errors.push("Your cart is empty");
  }

  if (!customerName || customerName.trim().length < 3) {
    errors.push("Name must be at least 3 characters");
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailPattern.test(email.trim())) {
    errors.push("Enter a valid email address");
  }

  if (!phoneCountryCode) {
    errors.push("Please select your country");
  }

  if (!phoneNumber || !/^\d{7,15}$/.test(phoneNumber)) {
    errors.push("Enter a valid phone number");
  }

  if (!address || address.trim().length < 5) {
    errors.push("Address must be at least 5 characters");
  }

  if (!deliveryDate) {
    errors.push("Choose a delivery date");
  }

  else if (deliveryDate < tomorrowISO(now)) {
    errors.push("Delivery date must be in the future");
  }

  return errors;
}
