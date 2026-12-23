import { configureStore } from "@reduxjs/toolkit";
import ProductSlice from "./features/ProductSlice";
import CartSlice from "./features/CartSlice";
import OrderSlice from "./features/OrderSlice";
import StoreSlice from "./features/StoreSlice";

export const store = configureStore({
    reducer: {
        products: ProductSlice,
        cart: CartSlice,
        orders: OrderSlice,
        stores: StoreSlice
    }
});
