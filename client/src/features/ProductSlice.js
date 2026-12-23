import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { API } from "../api";
const getOwnerConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("ownerToken")}`
    }
});

const API_URL = `${API}/products`;

// READ PRODUCTS
export const getProducts = createAsyncThunk(
    "products/getProducts",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(API_URL);
            return response.data;
        }
        catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Unable to load products"
            );
        }
    }
);

// CREATE PRODUCT
export const addProduct = createAsyncThunk(
    "products/addProduct",
    async (product, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                API_URL,
                product,
                getOwnerConfig()
            );
            return response.data;
        }
        catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Unable to add product"
            );
        }
    }
);

// UPDATE PRODUCT
export const updateProduct = createAsyncThunk(
    "products/updateProduct",
    async (product, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `${API_URL}/${product._id}`,
                product,
                getOwnerConfig()
            );

            return response.data;
        }
        catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Unable to update product"
            );
        }
    }
);

// DELETE PRODUCT
export const deleteProduct = createAsyncThunk(
    "products/deleteProduct",
    async (id, { rejectWithValue }) => {
        try {
            await axios.delete(
                `${API_URL}/${id}`,
                getOwnerConfig()
            );
            return id;
        }
        catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Unable to delete product"
            );
        }
    }
);

const initialState = {
    products: [],
    isLoading: false,
    isSaving: false,
    isError: false,
    isSuccess: false,
    message: ""
};

const ProductSlice = createSlice({
    name: "products",

    initialState,

    reducers: {
        resetProductStatus: (state) => {
            state.isLoading = false;
            state.isSaving = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = "";
        }
    },

    extraReducers: (builder) => {

        // GET PRODUCTS
        builder.addCase(getProducts.pending, (state) => {
            state.isLoading = true;
        })

            .addCase(getProducts.fulfilled, (state, action) => {
                state.isLoading = false;
                state.products = action.payload;
                state.isSuccess = true;
            })

            .addCase(getProducts.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // ADD PRODUCT
            .addCase(addProduct.pending, (state) => {
                state.isSaving = true;
            })

            .addCase(addProduct.fulfilled, (state, action) => {
                state.isSaving = false;
                state.products.push(action.payload);
                state.isSuccess = true;
            })

            .addCase(addProduct.rejected, (state, action) => {
                state.isSaving = false;
                state.isError = true;
                state.message = action.payload;
            })

            // UPDATE PRODUCT
            .addCase(updateProduct.pending, (state) => {
                state.isSaving = true;
            })

            .addCase(updateProduct.fulfilled, (state, action) => {
                state.isSaving = false;

                const index = state.products.findIndex(
                    item => item._id === action.payload._id
                );

                if (index !== -1) {
                    state.products[index] = action.payload;
                }

                state.isSuccess = true;
            })

            .addCase(updateProduct.rejected, (state, action) => {
                state.isSaving = false;
                state.isError = true;
                state.message = action.payload;
            })

            // DELETE PRODUCT
            .addCase(deleteProduct.pending, (state) => {
                state.isSaving = true;
            })

            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.isSaving = false;

                state.products = state.products.filter(
                    item => item._id !== action.payload
                );

                state.isSuccess = true;
            })

            .addCase(deleteProduct.rejected, (state, action) => {
                state.isSaving = false;
                state.isError = true;
                state.message = action.payload;
            });
    }
});

export const { resetProductStatus } = ProductSlice.actions;

export default ProductSlice.reducer;
