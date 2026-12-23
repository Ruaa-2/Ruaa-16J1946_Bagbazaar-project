
import { createSlice } from "@reduxjs/toolkit";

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

const CartSlice = createSlice({
    name: "cart",

    initialState: {
        items: []
    },

    reducers: {

        addToCart: (state, action) => {
            const product = action.payload;

            if (product.inStock === false) return;

            const productId = String(product.id || product._id);
            const max = getMaxStock(product);

            if (max < 1) return;

            const found = state.items.find(
                item => String(item.id) === productId
            );

            if (found) {
                if (found.qty < max) {
                    found.qty += 1;
                }
            } else {
                state.items.push({
                    ...product,
                    id: productId,
                    qty: 1
                });
            }
        },

        updateQuantity: (state, action) => {
            const { id, quantity } = action.payload;

            const item = state.items.find(
                item => String(item.id) === String(id)
            );

            if (!item) return;

            const newQuantity = Number(quantity);
            const max = getMaxStock(item);

            if (!Number.isFinite(newQuantity)) return;
            if (max < 1) return;

            item.qty = Math.max(
                1,
                Math.min(Math.floor(newQuantity), max)
            );
        },

        removeFromCart: (state, action) => {
            state.items = state.items.filter(
                item => String(item.id) !== String(action.payload)
            );
        },

        clearCart: (state) => {
            state.items = [];
        }
    }
});

export const selectCartItems = (state) => state.cart.items;

export const selectCartCount = (state) =>
    state.cart.items.reduce((sum, item) => sum + item.qty, 0);

export const selectSubtotal = (state) =>
    state.cart.items.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
    );

export const {
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart
} = CartSlice.actions;

export default CartSlice.reducer;
