import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminArticles } from "../../features/articles/articleSlice.js";
import { fetchCategories } from "../../features/categories/categorySlice.js";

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

const getCategoryName = (article) => {
  if (typeof article?.category === "object" && article.category?.name) {
    return article.category.name;
  }
  return "Uncategorized";
};

const statusBadgeClass = (status) => {
  switch (status) {
    case "published":
      return "bg-neutral-900 text-white";
    case "archived":
      return "bg-neutral-200 text-neutral-700";
    case "draft":
    default:
      return "bg-neutral-100 text-neutral-800 border border-neutral-300";
  }
};

export default function AdminDashboardPage() {
  const dispatch = useDispatch();

  const { articles, pagination, loading, error } = useSelector(
    (state) => state.articles
  );
  const { categories } = useSelector((state) => state.categories);

  useEffect(() => {
    dispatch(fetchAdminArticles({ page: 1, limit: 10 }));
    if (!categories.length) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  const totalArticles =
    typeof pagination?.total === "number" ? pagination.total : articles.length;
  const publishedCount = articles.filter(
    (item) => item?.status === "published"
  ).length;
  const draftCount = articles.filter((item) => item?.status === "draft").length;
  const featuredCount = articles.filter((item) => Boolean(item?.isFeatured)).length;

  const recentArticles = articles.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Overview
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 mt-0.5">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/categories"
            className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100"
          >
            Categories
          </Link>
          <Link
            to="/admin/articles"
            className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100"
          >
            All Articles
          </Link>
          <Link
            to="/admin/articles/create"
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800"
          >
            + Create Article
          </Link>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="p-4 border border-red-300 bg-red-50 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <section
        aria-label="Editorial statistics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Total Articles
          </p>
          <p className="text-3xl font-extrabold text-neutral-950 mt-2">
            {totalArticles}
          </p>
          <p className="text-xs text-neutral-500 mt-1">All editorial records</p>
        </div>

        <div className="bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Published (Recent)
          </p>
          <p className="text-3xl font-extrabold text-neutral-950 mt-2">
            {publishedCount}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {featuredCount} marked featured
          </p>
        </div>

        <div className="bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Drafts (Recent)
          </p>
          <p className="text-3xl font-extrabold text-neutral-950 mt-2">
            {draftCount}
          </p>
          <p className="text-xs text-neutral-500 mt-1">Pending review/publish</p>
        </div>

        <div className="bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Categories
          </p>
          <p className="text-3xl font-extrabold text-neutral-950 mt-2">
            {categories.length}
          </p>
          <p className="text-xs text-neutral-500 mt-1">Active news sections</p>
        </div>
      </section>

      {/* Recent Articles Table */}
      <section className="bg-white border border-neutral-200">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
            Recent Articles
          </h2>
          <Link
            to="/admin/articles"
            className="text-xs font-semibold text-neutral-700 hover:text-neutral-950 hover:underline"
          >
            View all →
          </Link>
        </div>

        {loading && !recentArticles.length ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 bg-neutral-100 animate-pulse"
              />
            ))}
          </div>
        ) : recentArticles.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <th className="py-3 px-4">Headline</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {recentArticles.map((article) => {
                  const id = article?._id;
                  return (
                    <tr key={id} className="hover:bg-neutral-50/70">
                      <td className="py-3.5 px-4 font-semibold text-neutral-900 max-w-md">
                        <span className="line-clamp-1">{article?.title}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-neutral-600 whitespace-nowrap">
                        {getCategoryName(article)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${statusBadgeClass(
                            article?.status
                          )}`}
                        >
                          {article?.status || "draft"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-neutral-700 whitespace-nowrap">
                        {article?.isFeatured ? "Featured" : "—"}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-neutral-500 whitespace-nowrap">
                        {formatDate(article?.updatedAt || article?.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/articles/edit/${id}`}
                          className="text-xs font-semibold text-neutral-900 hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-neutral-600">
            No articles found.{" "}
            <Link
              to="/admin/articles/create"
              className="font-semibold text-neutral-900 underline"
            >
              Create your first article
            </Link>
            .
          </div>
        )}
      </section>
    </div>
  );
}