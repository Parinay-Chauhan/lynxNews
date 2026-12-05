import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import articleReducer from "../features/articles/articleSlice.js";
import categoryReducer from "../features/categories/categorySlice.js";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        articles: articleReducer,
        categories: categoryReducer,
    },
    devTools: import.meta.env.MODE !== "production",
});