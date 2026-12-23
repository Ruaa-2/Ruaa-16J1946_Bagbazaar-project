// Pure business-logic helpers (no database access) so they are easy to read and test.

export const CATEGORIES = ["Backpacks", "Luggage", "Handbags", "Accessories", "Other"];
export const SHIPPING_FEE = 2;          // OMR, home delivery
export const FREE_SHIPPING_MIN = 50;    // OMR, subtotal at or above this ships free

const round3 = (n) => Math.round(n * 1000) / 1000;

// ---------- PRODUCTS ----------
export function validateProduct(b = {}) {
    const errors = [];
    if (!b.name || String(b.name).trim().length < 2) errors.push("Name must be at least 2 characters");
    if (!b.brand || !String(b.brand).trim()) errors.push("Brand is required");
    if (!CATEGORIES.includes(b.category)) errors.push("Choose a valid category");

    const price = Number(b.price);
    if (b.price === "" || b.price == null || !Number.isFinite(price) || price <= 0)
        errors.push("Price must be a number greater than 0");

    const stock = Number(b.stock);
    if (b.stock === "" || b.stock == null || !Number.isInteger(stock) || stock < 0)
        errors.push("Stock must be a whole number, 0 or more");

    if (!b.image || !/^https?:\/\//i.test(String(b.image).trim()))
        errors.push("Image must be a link starting with http:// or https://");
    return errors;
}

// Only these fields are ever saved. inStock is calculated here, never trusted from the client.
export function pickProductFields(b) {
    const stock = Number(b.stock);
    return {
        name: String(b.name).trim(),
        brand: String(b.brand).trim(),
        category: b.category,
        price: Number(b.price),
        stock,
        image: String(b.image).trim(),
        inStock: stock > 0
    };
}

// ---------- ORDERS ----------
export function validateOrderInput(b = {}) {

    const errors = [];

    if (!b.customerName || String(b.customerName).trim().length < 3)
        errors.push("Name must be at least 3 characters");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!b.email || !emailPattern.test(String(b.email).trim()))
        errors.push("Enter a valid email address");

    if (!b.phoneCountryCode || !/^\+\d{1,4}$/.test(b.phoneCountryCode))
        errors.push("Please select a valid country code");

    if (!b.phoneNumber || !/^\d{7,15}$/.test(String(b.phoneNumber)))
        errors.push("Enter a valid phone number");

    if (!b.address || String(b.address).trim().length < 5)
        errors.push("Address must be at least 5 characters");

    if (!["home", "pickup"].includes(b.deliveryMethod))
        errors.push("Choose a delivery method");

    const todayStr = new Date().toISOString().slice(0, 10);

    const dateStr = String(b.deliveryDate || "");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || Number.isNaN(Date.parse(dateStr)))
        errors.push("Choose a delivery date");

    else if (dateStr <= todayStr)
        errors.push("Delivery date must be in the future");

    if (!Array.isArray(b.items) || b.items.length === 0) {

        errors.push("Your cart is empty");

    } else {

        const seen = new Set();

        for (const item of b.items) {

            if (!item || !item.productId) {
                errors.push("Every item needs a product id");
                continue;
            }

            if (seen.has(String(item.productId)))
                errors.push("The same product appears twice");

            seen.add(String(item.productId));

            if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)
                errors.push("Quantity must be a whole number from 1 to 99");

        }
    }

    return errors;
}


// lines: [{ price, quantity }]
export function calcTotals(lines, deliveryMethod) {
    const subtotal = round3(lines.reduce((sum, l) => sum + l.price * l.quantity, 0));
    const shipping = deliveryMethod === "pickup" || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
    return { subtotal, shipping, total: round3(subtotal + shipping) };
}

// ---------- LOCATION ----------
// Haversine formula: distance in km between two latitude/longitude points.
export function distanceKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(lat2 - lat1);
    const dLng = rad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.asin(Math.sqrt(a));
}
