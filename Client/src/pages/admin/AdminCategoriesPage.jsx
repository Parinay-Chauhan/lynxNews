import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCategories,
  createCategory,
  deleteCategory,
  clearCategoryError,
} from "../../features/categories/categorySlice.js";

const formatDate = (dateString) => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function AdminCategoriesPage() {
  const dispatch = useDispatch();

  const { categories, loading, actionLoading, error } = useSelector(
    (state) => state.categories
  );

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    dispatch(fetchCategories());
    return () => {
      dispatch(clearCategoryError());
    };
  }, [dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError("");
    if (successMessage) setSuccessMessage("");
    if (error) dispatch(clearCategoryError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedDesc = formData.description.trim();

    if (!trimmedName) {
      setValidationError("Category name is required.");
      return;
    }

    const payload = trimmedDesc
      ? { name: trimmedName, description: trimmedDesc }
      : { name: trimmedName };

    const resultAction = await dispatch(createCategory(payload));
    if (createCategory.fulfilled.match(resultAction)) {
      setFormData({ name: "", description: "" });
      setSuccessMessage(`Category "${trimmedName}" created.`);
    }
  };

  const handleDelete = async (category) => {
    const id = category?._id || category?.id;
    if (!id) return;

    const confirmed = window.confirm(
      `Delete category "${category.name}"? Articles in this category may be affected.`
    );
    if (!confirmed) return;

    setSuccessMessage("");
    const resultAction = await dispatch(deleteCategory(id));
    if (deleteCategory.fulfilled.match(resultAction)) {
      setSuccessMessage(`Category "${category.name}" deleted.`);
    }
  };

  const displayError = validationError || error;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Taxonomy
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 mt-0.5">
          Manage Categories
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          {categories.length} {categories.length === 1 ? "category" : "categories"} configured
        </p>
      </div>

      {/* Alerts */}
      {displayError && (
        <div
          role="alert"
          className="p-4 border border-red-300 bg-red-50 text-sm text-red-800"
        >
          {displayError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="p-4 border border-neutral-300 bg-neutral-100 text-sm font-medium text-neutral-900"
        >
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Category Form */}
        <section className="lg:col-span-4 bg-white border border-neutral-200 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900 border-b border-neutral-200 pb-3 mb-4">
            Add Category
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="category-name"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
              >
                Name *
              </label>
              <input
                id="category-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., World, Technology, Sports"
                className="w-full px-3.5 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="category-description"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
              >
                Description
              </label>
              <textarea
                id="category-description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Optional short summary for this section"
                className="w-full px-3.5 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
              />
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {actionLoading ? "Saving..." : "Create Category"}
            </button>
          </form>
        </section>

        {/* Categories List Table */}
        <section className="lg:col-span-8 bg-white border border-neutral-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Existing Categories
            </h2>
            <span className="text-xs text-neutral-500">
              {categories.length} total
            </span>
          </div>

          {loading && !categories.length ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-11 bg-neutral-100 animate-pulse" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Slug</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4">Created</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {categories.map((category) => {
                    const id = category?._id || category?.id;
                    return (
                      <tr key={id} className="hover:bg-neutral-50/70">
                        <td className="py-3.5 px-4 font-bold text-neutral-900 whitespace-nowrap">
                          {category?.name}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-mono text-neutral-600 whitespace-nowrap">
                          {category?.slug || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-neutral-600 max-w-xs">
                          <span className="line-clamp-1">
                            {category?.description || "—"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-neutral-500 whitespace-nowrap">
                          {formatDate(category?.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleDelete(category)}
                            className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-neutral-600">
              No categories created yet. Use the form on the left to add one.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}