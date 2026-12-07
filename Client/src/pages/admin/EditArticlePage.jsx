import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  updateArticle,
  clearArticleError,
} from "../../features/articles/articleSlice.js";
import { fetchCategories } from "../../features/categories/categorySlice.js";
import axiosInstance from "../../api/axiosInstance.js";

const parseTagsInput = (tagsText = "") =>
  tagsText
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

const formatTagsForInput = (tags) => {
  if (!tags) return "";
  if (Array.isArray(tags)) {
    return tags
      .flatMap((item) => {
        if (typeof item === "string") {
          try {
            const parsed = JSON.parse(item);
            return Array.isArray(parsed) ? parsed : [item];
          } catch {
            return item.split(",");
          }
        }
        return [String(item)];
      })
      .map((tag) => tag.trim())
      .filter(Boolean)
      .join(", ");
  }
  return String(tags);
};

const getExistingCoverUrl = (article) =>
  article?.coverImage?.url ||
  (typeof article?.coverImage === "string" ? article.coverImage : "") ||
  "";

const getCategoryId = (article) => {
  if (typeof article?.category === "object" && article.category?._id) {
    return article.category._id;
  }
  return article?.category || "";
};

export default function EditArticlePage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { articles, actionLoading, error } = useSelector(
    (state) => state.articles
  );
  const { categories, loading: categoriesLoading } = useSelector(
    (state) => state.categories
  );

  const storeArticle = articles.find((item) => item?._id === id) || null;

  const [sourceArticle, setSourceArticle] = useState(storeArticle);
  const [fetchingArticle, setFetchingArticle] = useState(!storeArticle);
  const [loadError, setLoadError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    category: "",
    tagsText: "",
    status: "draft",
    isFeatured: false,
  });

  const [coverImageFile, setCoverImageFile] = useState(null);
  const [newImagePreviewUrl, setNewImagePreviewUrl] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (!categories.length) {
      dispatch(fetchCategories());
    }
    return () => {
      dispatch(clearArticleError());
    };
  }, [dispatch, categories.length]);

  useEffect(() => {
    let isCancelled = false;

    const loadArticleData = async () => {
      if (storeArticle) {
        if (!isCancelled) {
          setSourceArticle(storeArticle);
          setFetchingArticle(false);
          setLoadError("");
        }
        return;
      }

      if (!id) return;
      setFetchingArticle(true);
      setLoadError("");

      try {
        const res = await axiosInstance.get("/articles/admin/all", {
          params: { page: 1, limit: 100 },
        });
        const payload = res.data?.data || res.data || {};
        const list = Array.isArray(payload.articles)
          ? payload.articles
          : Array.isArray(payload)
            ? payload
            : [];
        const matched = list.find((item) => item?._id === id);

        if (!isCancelled) {
          if (matched) {
            setSourceArticle(matched);
          } else {
            setLoadError("Article not found.");
          }
        }
      } catch (err) {
        if (!isCancelled) {
          setLoadError(err?.message || "Failed to load article details.");
        }
      } finally {
        if (!isCancelled) {
          setFetchingArticle(false);
        }
      }
    };

    loadArticleData();

    return () => {
      isCancelled = true;
    };
  }, [id, storeArticle]);

  useEffect(() => {
    if (!sourceArticle) return;
    setFormData({
      title: sourceArticle.title || "",
      summary: sourceArticle.summary || "",
      content: sourceArticle.content || "",
      category: getCategoryId(sourceArticle),
      tagsText: formatTagsForInput(sourceArticle.tags),
      status: sourceArticle.status || "draft",
      isFeatured: Boolean(sourceArticle.isFeatured),
    });
  }, [sourceArticle]);

  useEffect(() => {
    if (!coverImageFile) {
      setNewImagePreviewUrl("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(coverImageFile);
    setNewImagePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [coverImageFile]);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (validationError) setValidationError("");
    if (error) dispatch(clearArticleError());
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setCoverImageFile(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setValidationError("Please select a valid image file for cover image.");
      e.target.value = "";
      return;
    }

    const maxBytes = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxBytes) {
      setValidationError("Cover image size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    if (validationError) setValidationError("");
    setCoverImageFile(file);
  };

  const handleClearNewImage = () => {
    setCoverImageFile(null);
    const input = document.getElementById("coverImage");
    if (input) input.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const title = formData.title.trim();
    const summary = formData.summary.trim();
    const content = formData.content.trim();
    const category = formData.category;

    if (!title || !summary || !content || !category) {
      setValidationError(
        "Title, summary, category, and content are required."
      );
      return;
    }

    const articleData = {
      title,
      summary,
      content,
      category,
      status: formData.status,
      isFeatured: Boolean(formData.isFeatured),
      tags: parseTagsInput(formData.tagsText),
    };

    if (coverImageFile) {
      articleData.coverImage = coverImageFile;
    }

    const resultAction = await dispatch(updateArticle({ id, articleData }));
    if (updateArticle.fulfilled.match(resultAction)) {
      navigate("/admin/articles", { replace: true });
    }
  };

  const existingCoverUrl = getExistingCoverUrl(sourceArticle);
  const activePreviewUrl = newImagePreviewUrl || existingCoverUrl;
  const displayError = validationError || error || loadError;

  if (fetchingArticle) {
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="h-8 w-56 bg-neutral-100 animate-pulse" />
        <div className="h-96 bg-neutral-100 animate-pulse border border-neutral-200" />
      </div>
    );
  }

  if (loadError && !sourceArticle) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-neutral-200 p-8 text-center space-y-4">
        <h1 className="text-xl font-extrabold text-neutral-950">
          {loadError}
        </h1>
        <Link
          to="/admin/articles"
          className="inline-block px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800"
        >
          ← Back to Articles
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Editorial Composer
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 mt-0.5">
            Edit Article
          </h1>
        </div>

        <Link
          to="/admin/articles"
          className="text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:text-neutral-950"
        >
          ← Back to Articles
        </Link>
      </div>

      {/* Alert */}
      {displayError && (
        <div
          role="alert"
          className="p-4 border border-red-300 bg-red-50 text-sm text-red-800"
        >
          {displayError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-neutral-200 p-6 sm:p-8 space-y-6"
        noValidate
      >
        {/* Title */}
        <div className="space-y-1.5">
          <label
            htmlFor="title"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Headline / Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleFieldChange}
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
          />
        </div>

        {/* Summary */}
        <div className="space-y-1.5">
          <label
            htmlFor="summary"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Summary / Standfirst *
          </label>
          <textarea
            id="summary"
            name="summary"
            rows={2}
            value={formData.summary}
            onChange={handleFieldChange}
            className="w-full px-3.5 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
          />
        </div>

        {/* Category & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label
              htmlFor="category"
              className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
            >
              Category *
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleFieldChange}
              disabled={categoriesLoading}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select a category"}
              </option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="status"
              className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
            >
              Publishing Status
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleFieldChange}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Cover Image Replacement & Preview */}
        <div className="space-y-2">
          <label
            htmlFor="coverImage"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Replace Cover Image (Optional)
          </label>
          <input
            id="coverImage"
            name="coverImage"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-neutral-700 file:mr-4 file:py-2 file:px-4 file:border file:border-neutral-300 file:text-xs file:font-semibold file:uppercase file:tracking-wider file:bg-neutral-100 file:text-neutral-900 hover:file:bg-neutral-200 cursor-pointer"
          />

          {activePreviewUrl && (
            <div className="pt-2 space-y-2">
              <div className="aspect-video max-w-md overflow-hidden border border-neutral-200 bg-neutral-100">
                <img
                  src={activePreviewUrl}
                  alt="Article cover preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between max-w-md text-xs text-neutral-500">
                <span>
                  {newImagePreviewUrl
                    ? "New cover image selected"
                    : "Current cover image"}
                </span>
                {newImagePreviewUrl && (
                  <button
                    type="button"
                    onClick={handleClearNewImage}
                    className="font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    Revert to existing image
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="space-y-1.5">
          <label
            htmlFor="tagsText"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Tags (comma-separated)
          </label>
          <input
            id="tagsText"
            name="tagsText"
            type="text"
            value={formData.tagsText}
            onChange={handleFieldChange}
            placeholder="e.g., economy, policy, global markets"
            className="w-full px-3.5 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
          />
        </div>

        {/* Body Content */}
        <div className="space-y-1.5">
          <label
            htmlFor="content"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Article Body *
          </label>
          <textarea
            id="content"
            name="content"
            rows={12}
            value={formData.content}
            onChange={handleFieldChange}
            className="w-full px-3.5 py-2.5 text-sm leading-relaxed border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
          />
        </div>

        {/* Featured Toggle */}
        <div className="pt-1">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-neutral-800 cursor-pointer">
            <input
              type="checkbox"
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleFieldChange}
              className="w-4 h-4 accent-neutral-900 cursor-pointer"
            />
            <span>Feature this story in Top Stories</span>
          </label>
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-neutral-200 flex items-center justify-end gap-3">
          <Link
            to="/admin/articles"
            className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={actionLoading}
            className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {actionLoading ? "Updating Article..." : "Update Article"}
          </button>
        </div>
      </form>
    </div>
  );
}