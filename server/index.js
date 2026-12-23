import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import crypto from "crypto";
import ProductModel from "./models/Products.js";
import OrderModel from "./models/Orders.js";
import StoreModel from "./models/Stores.js";
import {
    validateProduct,
    pickProductFields,
    validateOrderInput,
    calcTotals,
    distanceKm
} from "./utils/logic.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3002;
// OWNER AUTHENTICATION

const ownerTokens = new Set();

app.post("/api/owner/login", (req, res) => {
    const { email, password } = req.body;

    if (
        email !== process.env.OWNER_EMAIL ||
        password !== process.env.OWNER_PASSWORD
    ) {
        return res.status(401).send({
            message: "Invalid email or password"
        });
    }

    const token = crypto.randomUUID();

    ownerTokens.add(token);

    res.status(200).send({
        message: "Owner login successful",
        token
    });
});

// PROTECT OWNER ACTIONS

function verifyOwner(req, res, next) {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token || !ownerTokens.has(token)) {
        return res.status(401).send({
            message: "Owner login required"
        });
    }

    next();
}

// DATABASE CONNECTION
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Database connected successfully"))
    .catch(error => console.log(error));

// One place to send validation errors: "message" is what the Redux slices show.
function sendErrors(res, status, errors) {
    res.status(status).send({ message: errors.join(", "), errors });
}

// ======================= PRODUCTS =======================

// READ ALL PRODUCTS
app.get("/api/products", async (req, res) => {
    try {
        const products = await ProductModel.find().sort({ createdAt: -1 });
        res.status(200).send(products);
    }
    catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// CREATE PRODUCT (validated on the server before saving)
app.post("/api/products", verifyOwner, async (req, res) => {
    try {
        const errors = validateProduct(req.body);
        if (errors.length) return sendErrors(res, 400, errors);

        const savedProduct = await new ProductModel(pickProductFields(req.body)).save();
        res.status(201).send(savedProduct);
    }
    catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// UPDATE PRODUCT
app.put("/api/products/:id", verifyOwner, async (req, res) => {
    try {
        const errors = validateProduct(req.body);
        if (errors.length) return sendErrors(res, 400, errors);

        const updatedProduct = await ProductModel.findByIdAndUpdate(
            req.params.id,
            pickProductFields(req.body),
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).send({ message: "Product not found" });
        }
        res.status(200).send(updatedProduct);
    }
    catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// DELETE PRODUCT
app.delete("/api/products/:id", verifyOwner, async (req, res) => {
    try {
        const deletedProduct = await ProductModel.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).send({ message: "Product not found" });
        }
        res.status(200).send({ message: "Product deleted successfully" });
    }
    catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// ======================= ORDERS =======================

// READ ALL ORDERS
app.get("/api/orders", async (req, res) => {
    try {
        res.status(200).send(await OrderModel.find().sort({ createdAt: -1 }));
    }
    catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// CREATE ORDER: the server checks stock, reads the real prices from the database,
// calculates subtotal / shipping / total, and reduces the stock. The browser's numbers are never trusted.
app.post("/api/orders", async (req, res) => {
    try {
        const errors = validateOrderInput(req.body);
        if (errors.length) return sendErrors(res, 400, errors);

        const {
            customerName,
            email,
            phoneCountryCode,
            phoneNumber,
            address,
            deliveryMethod,
            deliveryDate,
            items
        } = req.body;

        const ids = items.map(i => String(i.productId));
        if (!ids.every(id => mongoose.Types.ObjectId.isValid(id)))
            return sendErrors(res, 400, ["Invalid product id"]);

        const products = await ProductModel.find({ _id: { $in: ids } });
        const lines = [];
        const problems = [];

        for (const item of items) {
            const product = products.find(p => p._id.toString() === String(item.productId));
            if (!product) { problems.push("A product in your cart no longer exists"); continue; }
            if (item.quantity > product.stock) {
                problems.push(`Only ${product.stock} of ${product.name} left in stock`);
                continue;
            }
            lines.push({
                product: product._id,
                name: product.name,
                price: product.price,       // price comes from the database
                quantity: item.quantity
            });
        }
        if (problems.length) return sendErrors(res, 400, problems);

        const totals = calcTotals(lines, deliveryMethod);

        // Reduce stock and update inStock
        for (const line of lines) {

            // Decrease product stock safely
            const updatedProduct = await ProductModel.findOneAndUpdate(
                {
                    _id: line.product,
                    stock: { $gte: line.quantity }
                },
                {
                    $inc: { stock: -line.quantity }
                },
                {
                    new: true
                }
            );

            // Check if stock is available
            if (!updatedProduct) {
                return sendErrors(res, 400, [
                    `Not enough stock for ${line.name}`
                ]);
            }

            // Update inStock based on remaining quantity
            await ProductModel.updateOne(
                { _id: line.product },
                {
                    $set: {
                        inStock: updatedProduct.stock > 0
                    }
                }
            );
        }

        const order = await OrderModel.create({

            customerName: customerName.trim(),

            email: email.trim().toLowerCase(),

            phoneCountryCode,

            phoneNumber,

            address: address.trim(),

            deliveryMethod,

            deliveryDate: new Date(deliveryDate),

            items: lines,

            ...totals

        });
        res.status(201).send(order);
    }
    catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// UPDATE ORDER STATUS (seller)
app.put("/api/orders/:id/status", async (req, res) => {
    try {
        const allowed = ["Pending", "Shipped", "Delivered", "Cancelled"];
        if (!allowed.includes(req.body.status))
            return sendErrors(res, 400, ["Invalid status"]);

        const order = await OrderModel.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        );
        if (!order) return res.status(404).send({ message: "Order not found" });
        res.status(200).send(order);
    }
    catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// ======================= STORES (location-based service) =======================

app.get("/api/stores", async (req, res) => {
    try {
        res.status(200).send(await StoreModel.find());
    }
    catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// GET /api/stores/nearest?lat=..&lng=..&limit=3
// lat/lng are the user's REAL position from the browser's Geolocation API.
app.get("/api/stores/nearest", async (req, res) => {
    try {
        const lat = Number(req.query.lat);
        const lng = Number(req.query.lng);
        const valid = req.query.lat !== undefined && req.query.lng !== undefined &&
            Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
            Number.isFinite(lng) && lng >= -180 && lng <= 180;
        if (!valid) return sendErrors(res, 400, ["A valid lat and lng are required"]);

        const limit = Math.min(Math.max(parseInt(req.query.limit) || 3, 1), 10);
        const stores = await StoreModel.find({ isOpen: true });

        const ranked = stores
            .map(s => ({
                _id: s._id,
                name: s.name,
                address: s.address,
                lat: s.lat,
                lng: s.lng,
                distanceKm: Math.round(distanceKm(lat, lng, s.lat, s.lng) * 10) / 10
            }))
            .sort((a, b) => a.distanceKm - b.distanceKm)
            .slice(0, limit);

        res.status(200).send(ranked);
    }
    catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// START SERVER
app.listen(PORT, () => {
    console.log("Server connected at port " + PORT);
});
