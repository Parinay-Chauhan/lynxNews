import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axiosInstance.js";

const buildArticleFormData = (payload) => {
  if (payload instanceof FormData) {
    return payload;
  }

  const formData = new FormData();
  Object.entries(payload || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (key === "coverImage") {
      if (value instanceof File || value instanceof Blob) {
        formData.append("coverImage", value);
      }
      return;
    }

    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
      return;
    }

    formData.append(key, String(value));
  });

  return formData;
};

export const fetchPublishedArticles = createAsyncThunk(
  "articles/fetchPublishedArticles",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { page = 1, limit = 12, search = "" } = params;
      const query = { page, limit };
      if (search?.trim()) query.search = search.trim();

      const response = await axiosInstance.get("/articles", { params: query });
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error?.message || "Failed to fetch published articles"
      );
    }
  }
);

export const fetchFeaturedArticles = createAsyncThunk(
  "articles/fetchFeaturedArticles",
  async (limit = 5, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/articles/featured", {
        params: { limit },
      });
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error?.message || "Failed to fetch featured articles"
      );
    }
  }
);

export const fetchArticlesByCategory = createAsyncThunk(
  "articles/fetchArticlesByCategory",
  async ({ slugOrId, page = 1, limit = 12 }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/articles/category/${encodeURIComponent(slugOrId)}`,
        { params: { page, limit } }
      );
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error?.message || "Failed to fetch articles by category"
      );
    }
  }
);

export const fetchArticleBySlug = createAsyncThunk(
  "articles/fetchArticleBySlug",
  async (slug, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/articles/${encodeURIComponent(slug)}`
      );
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to fetch article");
    }
  }
);

export const fetchAdminArticles = createAsyncThunk(
  "articles/fetchAdminArticles",
  async (params = {}, { rejectWithValue }) => {
    try {
      const {
        page = 1,
        limit = 12,
        status = "",
        category = "",
        search = "",
      } = params;

      const query = { page, limit };
      if (status && status !== "all") query.status = status;
      if (category && category !== "all") query.category = category;
      if (search?.trim()) query.search = search.trim();

      const response = await axiosInstance.get("/articles/admin/all", {
        params: query,
      });
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to fetch admin articles");
    }
  }
);

export const createArticle = createAsyncThunk(
  "articles/createArticle",
  async (articleData, { rejectWithValue }) => {
    try {
      const formData = buildArticleFormData(articleData);
      const response = await axiosInstance.post("/articles", formData);
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to create article");
    }
  }
);

export const updateArticle = createAsyncThunk(
  "articles/updateArticle",
  async ({ id, articleData }, { rejectWithValue }) => {
    try {
      const formData = buildArticleFormData(articleData);
      const response = await axiosInstance.patch(`/articles/${id}`, formData);
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to update article");
    }
  }
);

export const updateArticleStatus = createAsyncThunk(
  "articles/updateArticleStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(`/articles/${id}/status`, {
        status,
      });
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to update status");
    }
  }
);

export const toggleFeatured = createAsyncThunk(
  "articles/toggleFeatured",
  async ({ id, isFeatured }, { rejectWithValue }) => {
    try {
      const payload =
        typeof isFeatured === "boolean" ? { isFeatured } : undefined;
      const response = await axiosInstance.patch(
        `/articles/${id}/featured`,
        payload
      );
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error?.message || "Failed to toggle featured status"
      );
    }
  }
);

export const deleteArticle = createAsyncThunk(
  "articles/deleteArticle",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(`/articles/${id}`);
      const returnedId = response.data?.data?._id || id;
      return returnedId;
    } catch (error) {
      return rejectWithValue(error?.message || "Failed to delete article");
    }
  }
);

const initialPagination = {
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 0,
};

const replaceArticleInList = (list, updatedArticle) => {
  if (!Array.isArray(list) || !updatedArticle?._id) return;
  const idx = list.findIndex((item) => item._id === updatedArticle._id);
  if (idx !== -1) {
    list[idx] = updatedArticle;
  }
};

const articleSlice = createSlice({
  name: "articles",
  initialState: {
    articles: [],
    featuredArticles: [],
    categoryArticles: [],
    activeCategory: null,
    currentArticle: null,
    pagination: { ...initialPagination },
    filters: {
      status: "",
      category: "",
      search: "",
      page: 1,
      limit: 12,
    },
    loading: false,
    actionLoading: false,
    error: null,
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },
    resetFilters: (state) => {
      state.filters = {
        status: "",
        category: "",
        search: "",
        page: 1,
        limit: 12,
      };
    },
    clearCurrentArticle: (state) => {
      state.currentArticle = null;
    },
    clearArticleError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Published articles (Home / Search)
      .addCase(fetchPublishedArticles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPublishedArticles.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload || {};
        state.articles = Array.isArray(payload.articles)
          ? payload.articles
          : Array.isArray(payload)
            ? payload
            : [];
        state.pagination = payload.pagination || { ...initialPagination };
      })
      .addCase(fetchPublishedArticles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Featured articles
      .addCase(fetchFeaturedArticles.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchFeaturedArticles.fulfilled, (state, action) => {
        const payload = action.payload;
        state.featuredArticles = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.articles)
            ? payload.articles
            : [];
      })
      .addCase(fetchFeaturedArticles.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Articles by category
      .addCase(fetchArticlesByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchArticlesByCategory.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload || {};
        state.activeCategory = payload.category || null;
        state.categoryArticles = Array.isArray(payload.articles)
          ? payload.articles
          : [];
        state.pagination = payload.pagination || { ...initialPagination };
      })
      .addCase(fetchArticlesByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Single article by slug
      .addCase(fetchArticleBySlug.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchArticleBySlug.fulfilled, (state, action) => {
        state.loading = false;
        state.currentArticle = action.payload || null;
      })
      .addCase(fetchArticleBySlug.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Admin articles list
      .addCase(fetchAdminArticles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminArticles.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload || {};
        state.articles = Array.isArray(payload.articles)
          ? payload.articles
          : Array.isArray(payload)
            ? payload
            : [];
        state.pagination = payload.pagination || { ...initialPagination };
      })
      .addCase(fetchAdminArticles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create article
      .addCase(createArticle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createArticle.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload) {
          state.articles.unshift(action.payload);
        }
      })
      .addCase(createArticle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Update article
      .addCase(updateArticle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateArticle.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload) {
          replaceArticleInList(state.articles, action.payload);
          replaceArticleInList(state.featuredArticles, action.payload);
          if (state.currentArticle?._id === action.payload._id) {
            state.currentArticle = action.payload;
          }
        }
      })
      .addCase(updateArticle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Update status
      .addCase(updateArticleStatus.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateArticleStatus.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload) {
          replaceArticleInList(state.articles, action.payload);
          if (state.currentArticle?._id === action.payload._id) {
            state.currentArticle = action.payload;
          }
        }
      })
      .addCase(updateArticleStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Toggle featured
      .addCase(toggleFeatured.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(toggleFeatured.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload) {
          replaceArticleInList(state.articles, action.payload);
          if (state.currentArticle?._id === action.payload._id) {
            state.currentArticle = action.payload;
          }
        }
      })
      .addCase(toggleFeatured.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Delete article
      .addCase(deleteArticle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteArticle.fulfilled, (state, action) => {
        state.actionLoading = false;
        const deletedId = action.payload;
        state.articles = state.articles.filter((item) => item._id !== deletedId);
        state.featuredArticles = state.featuredArticles.filter(
          (item) => item._id !== deletedId
        );
        state.categoryArticles = state.categoryArticles.filter(
          (item) => item._id !== deletedId
        );
      })
      .addCase(deleteArticle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setFilters,
  resetFilters,
  clearCurrentArticle,
  clearArticleError,
} = articleSlice.actions;

export default articleSlice.reducer;