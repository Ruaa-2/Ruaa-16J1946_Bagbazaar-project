import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { API } from "../api";

// Nearest stores for the user's REAL coordinates (from navigator.geolocation).
export const fetchNearestStores = createAsyncThunk(
    "stores/fetchNearest",
    async ({ lat, lng }, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${API}/stores/nearest`, {
                params: { lat, lng, limit: 3 }
            });
            return response.data;
        }
        catch (error) {
            return rejectWithValue(error.response?.data?.message || "Unable to load stores");
        }
    }
);

const StoreSlice = createSlice({
    name: "stores",
    initialState: { stores: [], isLoading: false, isError: false, message: "" },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchNearestStores.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = "";
            })
            .addCase(fetchNearestStores.fulfilled, (state, action) => {
                state.isLoading = false;
                state.stores = action.payload;
            })
            .addCase(fetchNearestStores.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    }
});

export default StoreSlice.reducer;
