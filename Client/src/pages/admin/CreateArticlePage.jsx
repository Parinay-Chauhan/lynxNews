import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createArticle,
  clearArticleError,
} from "../../features/articles/articleSlice.js";
import { fetchCategories } from "../../features/categories/categorySlice.js";
import { compressImageFile } from "../../utils/helper.js";

const parseTagsInput = (tagsText = "") =>
  tagsText
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

export default function CreateArticlePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { actionLoading, error } = useSelector((state) => state.articles);
  const { categories, loading: categoriesLoading } = useSelector(
    (state) => state.categories
  );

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
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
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
    if (!coverImageFile) {
      setImagePreviewUrl("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(coverImageFile);
    setImagePreviewUrl(objectUrl);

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

  const handleRemoveImage = () => {
    setCoverImageFile(null);
    const fileInput = document.getElementById("coverImage");
    if (fileInput) fileInput.value = "";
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

    const compressedCover = coverImageFile
      ? await compressImageFile(coverImageFile)
      : undefined;

    const payload = {
      title,
      summary,
      content,
      category,
      status: formData.status,
      isFeatured: Boolean(formData.isFeatured),
      tags: parseTagsInput(formData.tagsText),
      coverImage: compressedCover,
    };

    const resultAction = await dispatch(createArticle(payload));
    if (createArticle.fulfilled.match(resultAction)) {
      navigate("/admin/articles", { replace: true });
    }
  };

  const displayError = validationError || error;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Editorial Composer
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 mt-0.5">
            Create Article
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
            placeholder="Enter a clear, factual headline"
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
            placeholder="Concise 1-2 sentence overview of the story"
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

        {/* Cover Image Upload & Preview */}
        <div className="space-y-2">
          <label
            htmlFor="coverImage"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Cover Image
          </label>
          <input
            id="coverImage"
            name="coverImage"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-neutral-700 file:mr-4 file:py-2 file:px-4 file:border file:border-neutral-300 file:text-xs file:font-semibold file:uppercase file:tracking-wider file:bg-neutral-100 file:text-neutral-900 hover:file:bg-neutral-200 cursor-pointer"
          />

          {imagePreviewUrl && (
            <div className="pt-2 space-y-2">
              <div className="aspect-video max-w-md overflow-hidden border border-neutral-200 bg-neutral-100">
                <img
                  src={imagePreviewUrl}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
              >
                Remove selected image
              </button>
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
            placeholder="Write the full article report. Separate paragraphs with a blank line."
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
            {actionLoading ? "Saving Article..." : "Save Article"}
          </button>
        </div>
      </form>
    </div>
  );
}