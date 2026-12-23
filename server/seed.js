// Fills the database with sample data.  Run:  npm run seed
// WARNING: it deletes everything in the products, orders and stores collections first.
import dotenv from "dotenv";
import mongoose from "mongoose";
import ProductModel from "./models/Products.js";
import OrderModel from "./models/Orders.js";
import StoreModel from "./models/Stores.js";
import { calcTotals } from "./utils/logic.js";

dotenv.config();

const products = [
    { name: "Trail Backpack 30L", brand: "Northline", category: "Backpacks", price: 18.5, stock: 12, image: "https://images.unsplash.com/photo-1622260614153-03223fb72052?w=500" },
    { name: "Cabin Suitcase", brand: "Voyager", category: "Luggage", price: 42, stock: 6, image: "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=500" },
    { name: "Leather Tote", brand: "Northline", category: "Handbags", price: 27.25, stock: 3, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500" },
    { name: "Laptop Sleeve", brand: "Voyager", category: "Accessories", price: 9.8, stock: 0, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500" },
    { name: "City Pack 20L", brand: "Voyager", category: "Backpacks", price: 14, stock: 8, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500" },
    { name: "Hiker Pro 45L", brand: "Northline", category: "Backpacks", price: 31.75, stock: 5, image: "https://images.unsplash.com/photo-1622260614153-03223fb72052?w=500" }
].map(p => ({ ...p, inStock: p.stock > 0 }));

// SAMPLE pickup points (the coordinates are approximate city centres: replace with your real stores).
const stores = [
    { name: "BagBazaar Muscat", address: "Muscat", lat: 23.588, lng: 58.3829 },
    { name: "BagBazaar Seeb", address: "Seeb", lat: 23.6702, lng: 58.1891 },
    { name: "BagBazaar Barka", address: "Barka", lat: 23.6781, lng: 57.8852 },
    { name: "BagBazaar Sohar", address: "Sohar", lat: 24.347, lng: 56.709 },
    { name: "BagBazaar Nizwa", address: "Nizwa", lat: 22.9333, lng: 57.5333, isOpen: false }
];

const customers = ["Aisha", "Salim", "Maryam", "Khalid", "Noor"];
const statuses = ["Pending", "Shipped", "Delivered", "Pending", "Cancelled"];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([ProductModel.deleteMany(), OrderModel.deleteMany(), StoreModel.deleteMany()]);

    const createdProducts = await ProductModel.insertMany(products);
    await StoreModel.insertMany(stores);

    const orders = customers.map((name, i) => {
        const product = createdProducts[i];
        const quantity = i + 1;
        const method = i % 2 === 0 ? "home" : "pickup";
        const totals = calcTotals([{ price: product.price, quantity }], method);
        return {
            customerName: name,
            email: `${name.toLowerCase()}@example.com`,
            phoneCountryCode: "+968",
            phoneNumber: `9123456${i}`,
            address: `Muscat, Building ${i + 10}`,
            deliveryMethod: method,
            deliveryDate: new Date(Date.now() + (i + 2) * 86400000),
            items: [{ product: product._id, name: product.name, price: product.price, quantity }],
            ...totals,
            isPaid: i % 2 === 1,
            status: statuses[i]
        };
    });
    await OrderModel.insertMany(orders);

    console.log(`Seeded ${createdProducts.length} products, ${stores.length} stores, ${orders.length} orders`);
    await mongoose.disconnect();
}

seed().catch(error => {
    console.error(error.message);
    process.exit(1);
});