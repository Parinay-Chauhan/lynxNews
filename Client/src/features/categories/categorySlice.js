import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axiosInstance.js"; 

export const fetchCategories = createAsyncThunk(
  "categories/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/categories");
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to fetch categories");
    }
  },
  {
    // Deduplicate concurrent/redundant category fetches across layout and page mounts.
    condition: (_, { getState }) => {
      const { loading, categories } = getState().categories;
      return !loading && categories.length === 0;
    },
  }
);

export const createCategory = createAsyncThunk(
  "categories/createCategory",
  async (categoryData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/categories", categoryData);
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to create category");
    }
  }
);

export const deleteCategory = createAsyncThunk(
  "categories/deleteCategory",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(`/categories/${id}`);
      return response.data?.data?._id || response.data?.data?.id || id;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to delete category");
    }
  }
);

const extractCategoryList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.categories)) return payload.categories;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const categorySlice = createSlice({
  name: "categories",
  initialState: {
    categories: [],
    loading: false,
    actionLoading: false,
    error: null,
  },
  reducers: {
    clearCategoryError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = extractCategoryList(action.payload);
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(createCategory.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.actionLoading = false;
        const created = action.payload?.category || action.payload;
        if (created?._id || created?.id) {
          state.categories.unshift(created);
        }
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      .addCase(deleteCategory.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.actionLoading = false;
        const deletedId = action.payload;
        state.categories = state.categories.filter(
          (cat) => cat._id !== deletedId && cat.id !== deletedId
        );
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCategoryError } = categorySlice.actions;
export default categorySlice.reducer;