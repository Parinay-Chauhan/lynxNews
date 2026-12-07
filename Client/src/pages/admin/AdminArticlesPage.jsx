import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAdminArticles,
  updateArticleStatus,
  toggleFeatured,
  deleteArticle,
} from "../../features/articles/articleSlice.js";
import { fetchCategories } from "../../features/categories/categorySlice.js";
import { getArticleImage as resolveArticleImage } from "../../utils/helper.js";

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getArticleImage = (article) =>
  resolveArticleImage(
    article,
    "https://placehold.co/160x100/f5f5f5/171717?text=News"
  );

const getCategoryName = (article) => {
  if (typeof article?.category === "object" && article.category?.name) {
    return article.category.name;
  }
  return "Uncategorized";
};

export default function AdminArticlesPage() {
  const dispatch = useDispatch();

  const {
    articles,
    pagination,
    loading,
    actionLoading,
    error,
  } = useSelector((state) => state.articles);
  const { categories } = useSelector((state) => state.categories);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!categories.length) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  useEffect(() => {
    dispatch(
      fetchAdminArticles({
        page,
        limit: 12,
        search: searchTerm.trim(),
        status: statusFilter,
        category: categoryFilter,
      })
    );
  }, [dispatch, page, searchTerm, statusFilter, categoryFilter]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleCategoryFilterChange = (e) => {
    setCategoryFilter(e.target.value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setPage(1);
  };

  const handleRowStatusChange = (articleId, nextStatus) => {
    dispatch(updateArticleStatus({ id: articleId, status: nextStatus }));
  };

  const handleToggleFeatured = (article) => {
    dispatch(
      toggleFeatured({
        id: article._id,
        isFeatured: !Boolean(article.isFeatured),
      })
    );
  };

  const handleDelete = (article) => {
    const confirmed = window.confirm(
      `Delete "${article.title}"? This action cannot be undone.`
    );
    if (confirmed) {
      dispatch(deleteArticle(article._id));
    }
  };

  const totalPages = pagination?.totalPages || 1;
  const totalCount =
    typeof pagination?.total === "number" ? pagination.total : articles.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Editorial Content
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 mt-0.5">
            All Articles
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            {totalCount} {totalCount === 1 ? "article" : "articles"} total
          </p>
        </div>

        <Link
          to="/admin/articles/create"
          className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800 self-start sm:self-auto"
        >
          + Create Article
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-neutral-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-5">
          <label
            htmlFor="admin-article-search"
            className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
          >
            Search
          </label>
          <input
            id="admin-article-search"
            type="search"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by title or keyword..."
            className="w-full px-3 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900"
          />
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="admin-status-filter"
            className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
          >
            Status
          </label>
          <select
            id="admin-status-filter"
            value={statusFilter}
            onChange={handleStatusFilterChange}
            className="w-full px-3 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="admin-category-filter"
            className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1"
          >
            Category
          </label>
          <select
            id="admin-category-filter"
            value={categoryFilter}
            onChange={handleCategoryFilterChange}
            className="w-full px-3 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 flex items-end">
          <button
            type="button"
            onClick={handleResetFilters}
            className="w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 text-neutral-700 hover:bg-neutral-100 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="p-4 border border-red-300 bg-red-50 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Articles Table */}
      <div className="bg-white border border-neutral-200 overflow-hidden">
        {loading && !articles.length ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-12 bg-neutral-100 animate-pulse" />
            ))}
          </div>
        ) : articles.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <th className="py-3 px-4">Article</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {articles.map((article) => {
                  const id = article._id;
                  const slug = article.slug || id;
                  const isFeatured = Boolean(article.isFeatured);

                  return (
                    <tr key={id} className="hover:bg-neutral-50/70 align-middle">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 max-w-md">
                          <img
                            src={getArticleImage(article)}
                            alt={article.title || "Article"}
                            className="w-16 h-11 object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-neutral-900 truncate">
                              {article.title}
                            </p>
                            {article.status === "published" && (
                              <Link
                                to={`/article/${encodeURIComponent(slug)}`}
                                className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 hover:underline"
                              >
                                View live →
                              </Link>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-neutral-600 whitespace-nowrap">
                        {getCategoryName(article)}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Change status for ${article.title}`}
                          value={article.status || "draft"}
                          disabled={actionLoading}
                          onChange={(e) =>
                            handleRowStatusChange(id, e.target.value)
                          }
                          className="px-2.5 py-1 text-xs font-semibold border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900 cursor-pointer"
                        >
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleToggleFeatured(article)}
                          className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
                            isFeatured
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white text-neutral-600 border-neutral-300 hover:bg-neutral-100"
                          }`}
                        >
                          {isFeatured ? "Featured" : "Standard"}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-neutral-500 whitespace-nowrap">
                        {formatDate(article.updatedAt || article.createdAt)}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3 text-xs font-semibold">
                          <Link
                            to={`/admin/articles/edit/${id}`}
                            className="text-neutral-900 hover:underline"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleDelete(article)}
                            className="text-red-700 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-neutral-800">
              No articles match the current filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider border border-neutral-300 text-neutral-800 hover:bg-neutral-100 cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            ← Previous
          </button>

          <span className="text-xs text-neutral-600">
            Page <strong className="text-neutral-950">{page}</strong> of{" "}
            <strong className="text-neutral-950">{totalPages}</strong>
          </span>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}