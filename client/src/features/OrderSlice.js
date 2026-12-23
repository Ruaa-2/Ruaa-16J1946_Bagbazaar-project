import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { API } from "../api";

// PLACE ORDER: the server validates everything and returns the real totals.
export const placeOrder = createAsyncThunk(
    "orders/placeOrder",
    async (order, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${API}/orders`, order);
            return response.data;
        }
        catch (error) {
            return rejectWithValue(
                error.response?.data?.errors ||
                [error.response?.data?.message || "Unable to place the order"]
            );
        }
    }
);

const initialState = {
    isSaving: false,
    isError: false,
    errors: [],
    lastOrder: null
};

const OrderSlice = createSlice({
    name: "orders",
    initialState,
    reducers: {
        resetOrderStatus: () => initialState
    },
    extraReducers: (builder) => {
        builder
            .addCase(placeOrder.pending, (state) => {
                state.isSaving = true;
                state.isError = false;
                state.errors = [];
            })
            .addCase(placeOrder.fulfilled, (state, action) => {
                state.isSaving = false;
                state.lastOrder = action.payload;
            })
            .addCase(placeOrder.rejected, (state, action) => {
                state.isSaving = false;
                state.isError = true;
                state.errors = action.payload || ["Unable to place the order"];
            });
    }
});

export const { resetOrderStatus } = OrderSlice.actions;
export default OrderSlice.reducer;
