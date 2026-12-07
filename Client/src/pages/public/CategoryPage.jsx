import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchArticlesByCategory } from "../../features/articles/articleSlice.js";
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

const getArticleImage = (article) =>
  article?.coverImage?.url ||
  article?.coverImage ||
  "https://placehold.co/800x450/f5f5f5/171717?text=News+Desk";

export default function CategoryPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();

  const {
    categoryArticles,
    activeCategory,
    pagination,
    loading,
    error,
  } = useSelector((state) => state.articles);

  const { categories } = useSelector((state) => state.categories);

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [slug]);

  useEffect(() => {
    if (!categories.length) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  useEffect(() => {
    if (slug) {
      dispatch(
        fetchArticlesByCategory({
          slugOrId: slug,
          page: currentPage,
          limit: 12,
        })
      );
    }
  }, [dispatch, slug, currentPage]);

  const matchedCategory =
    activeCategory ||
    categories.find(
      (cat) => cat.slug === slug || String(cat._id) === String(slug)
    );

  const categoryTitle = matchedCategory?.name || slug || "Category";
  const categoryDescription = matchedCategory?.description || "";
  const totalPages = pagination?.totalPages || 1;

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-8">
      {/* Category Header */}
      <header className="border-b-2 border-neutral-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
            <Link to="/" className="hover:text-neutral-950">
              Home
            </Link>
            <span>/</span>
            <span className="text-neutral-900">Section</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-neutral-950">
            {categoryTitle}
          </h1>
          {categoryDescription && (
            <p className="text-sm text-neutral-600 max-w-2xl">
              {categoryDescription}
            </p>
          )}
        </div>

        <div className="text-xs font-medium text-neutral-500">
          {typeof pagination?.total === "number"
            ? `${pagination.total} ${pagination.total === 1 ? "article" : "articles"}`
            : null}
        </div>
      </header>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="p-4 border border-red-300 bg-red-50 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && !categoryArticles.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 bg-neutral-100 animate-pulse border border-neutral-200"
            />
          ))}
        </div>
      ) : categoryArticles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryArticles.map((article) => {
            const articleSlug = article?.slug || article?._id;
            return (
              <article
                key={article?._id || articleSlug}
                className="group border border-neutral-200 bg-white flex flex-col"
              >
                <Link
                  to={`/article/${encodeURIComponent(articleSlug)}`}
                  className="block aspect-video overflow-hidden bg-neutral-100"
                >
                  <img
                    src={getArticleImage(article)}
                    alt={article?.title || "Article cover"}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      <span>{categoryTitle}</span>
                      <span>
                        {formatDate(article?.publishedAt || article?.createdAt)}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-neutral-900 group-hover:underline leading-snug line-clamp-2">
                      <Link to={`/article/${encodeURIComponent(articleSlug)}`}>
                        {article?.title}
                      </Link>
                    </h2>

                    {article?.summary && (
                      <p className="text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
                    <span>
                      {article?.author?.fullName ||
                        article?.author?.name ||
                        "Editorial Team"}
                    </span>
                    <Link
                      to={`/article/${encodeURIComponent(articleSlug)}`}
                      className="font-semibold text-neutral-900 hover:underline"
                    >
                      Read →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="border border-neutral-200 bg-neutral-50 p-10 text-center space-y-3">
          <h2 className="text-base font-bold text-neutral-900">
            No articles in {categoryTitle} yet
          </h2>
          <p className="text-sm text-neutral-600">
            Check back soon for new stories in this section or browse other categories.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-block px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800"
            >
              Back to Home
            </Link>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav
          aria-label="Category pagination"
          className="pt-4 border-t border-neutral-200 flex items-center justify-between gap-4"
        >
          <button
            type="button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage <= 1 || loading}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            ← Previous
          </button>

          <span className="text-xs font-medium text-neutral-600">
            Page <strong className="text-neutral-950">{currentPage}</strong> of{" "}
            <strong className="text-neutral-950">{totalPages}</strong>
          </span>

          <button
            type="button"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages || loading}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next →
          </button>
        </nav>
      )}
    </div>
  );
}