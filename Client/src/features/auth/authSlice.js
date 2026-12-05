import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axiosInstance.js"

const getStoredUser = () => {
    try {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

const initialUser = getStoredUser();
const initialToken = localStorage.getItem("accessToken") || null;

export const registerUser = createAsyncThunk(
    "auth/registerUser",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.post("/users/register", payload);
            return response.data?.data || response.data;
        } catch (error) {
            return rejectWithValue(error?.message || "Registration failed");
        }
    }
);

export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async (Credentials, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.post("/users/login", Credentials);
            return response.data?.data || response.data;
        } catch (error) {
            return rejectWithValue(error?.message || "Login failed");
        }
    }
);

const extractAuthPayload = (payload) => {
    const user = payload?.user || null;
    const token = payload?.accessToken || null;
    const role = user?.role || null;
    return { user, token, role };
};

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: initialUser,
        token: initialToken,
        role: initialUser?.role || null,
        loading: false,
        error: null
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.role = null;
            state.loading = false;
            state.error = null;
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
        },
        clearAuthError: (state) => {
            state.error = null;

        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;
                const { user, token, role } = extractAuthPayload(action.payload);
                if (user) {
                    state.user = user;
                    state.role = role;
                    localStorage.setItem("user", JSON.stringify(user));

                }
                if (token) {
                    state.token = token;
                    localStorage.setItem("accessToken", token);
                }
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Registration failed";
            })
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                const { user, token, role } = extractAuthPayload(action.payload);
                state.user = user;
                state.token = token;
                state.role = role;
                if (user) {
                    localStorage.setItem("user", JSON.stringify(user));
                }
                if (token) {
                    localStorage.setItem("accessToken", token);
                }
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Login failed";
            });
    },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;