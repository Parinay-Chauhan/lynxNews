import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchPublishedArticles,
  setFilters,
} from "../../features/articles/articleSlice.js";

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

const getCategoryLabel = (article) => {
  if (typeof article?.category === "object" && article.category?.name) {
    return article.category.name;
  }
  return "General";
};

export default function SearchPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryFromUrl = (searchParams.get("q") || "").trim();
  const pageFromUrl = Math.max(1, Number(searchParams.get("page")) || 1);

  const [inputValue, setInputValue] = useState(queryFromUrl);

  const { articles, pagination, loading, error } = useSelector(
    (state) => state.articles
  );

  useEffect(() => {
    setInputValue(queryFromUrl);
  }, [queryFromUrl]);

  useEffect(() => {
    dispatch(setFilters({ search: queryFromUrl, page: pageFromUrl }));
    dispatch(
      fetchPublishedArticles({
        page: pageFromUrl,
        limit: 12,
        search: queryFromUrl,
      })
    );
  }, [dispatch, queryFromUrl, pageFromUrl]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    const nextParams = {};
    if (trimmed) nextParams.q = trimmed;
    setSearchParams(nextParams);
  };

  const handleClearSearch = () => {
    setInputValue("");
    setSearchParams({});
  };

  const totalPages = pagination?.totalPages || 1;
  const totalResults =
    typeof pagination?.total === "number" ? pagination.total : articles.length;

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === pageFromUrl) {
      return;
    }
    const nextParams = {};
    if (queryFromUrl) nextParams.q = queryFromUrl;
    if (nextPage > 1) nextParams.page = String(nextPage);
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-8">
      {/* Search Header & Bar */}
      <header className="border-b-2 border-neutral-900 pb-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
          <Link to="/" className="hover:text-neutral-950">
            Home
          </Link>
          <span>/</span>
          <span className="text-neutral-900">Search</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
              {queryFromUrl
                ? `Results for "${queryFromUrl}"`
                : "Browse All Published Stories"}
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              {loading
                ? "Searching newsroom archive..."
                : `${totalResults} ${totalResults === 1 ? "article" : "articles"} found`}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center w-full md:w-auto gap-2"
          >
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search headlines, topics, keywords..."
              aria-label="Search articles"
              className="w-full sm:w-80 px-3.5 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold bg-neutral-900 text-white hover:bg-neutral-800 whitespace-nowrap cursor-pointer"
            >
              Search
            </button>
            {queryFromUrl && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-3 py-2 text-sm font-medium border border-neutral-300 text-neutral-700 hover:bg-neutral-100 whitespace-nowrap cursor-pointer"
              >
                Clear
              </button>
            )}
          </form>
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
      {loading && !articles.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 bg-neutral-100 animate-pulse border border-neutral-200"
            />
          ))}
        </div>
      ) : articles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => {
            const slug = article?.slug || article?._id;
            return (
              <article
                key={article?._id || slug}
                className="group border border-neutral-200 bg-white flex flex-col"
              >
                <Link
                  to={`/article/${encodeURIComponent(slug)}`}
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
                      <span>{getCategoryLabel(article)}</span>
                      <span>
                        {formatDate(article?.publishedAt || article?.createdAt)}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-neutral-900 group-hover:underline leading-snug line-clamp-2">
                      <Link to={`/article/${encodeURIComponent(slug)}`}>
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
                      to={`/article/${encodeURIComponent(slug)}`}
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
            No matching articles found
          </h2>
          <p className="text-sm text-neutral-600 max-w-md mx-auto">
            {queryFromUrl
              ? `We couldn't find any published stories matching "${queryFromUrl}". Try different keywords or browse all articles.`
              : "No published articles are available right now."}
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            {queryFromUrl && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
              >
                Show All Articles
              </button>
            )}
            <Link
              to="/"
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100"
            >
              Back to Home
            </Link>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav
          aria-label="Search results pagination"
          className="pt-4 border-t border-neutral-200 flex items-center justify-between gap-4"
        >
          <button
            type="button"
            onClick={() => handlePageChange(pageFromUrl - 1)}
            disabled={pageFromUrl <= 1 || loading}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            ← Previous
          </button>

          <span className="text-xs font-medium text-neutral-600">
            Page <strong className="text-neutral-950">{pageFromUrl}</strong> of{" "}
            <strong className="text-neutral-950">{totalPages}</strong>
          </span>

          <button
            type="button"
            onClick={() => handlePageChange(pageFromUrl + 1)}
            disabled={pageFromUrl >= totalPages || loading}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next →
          </button>
        </nav>
      )}
    </div>
  );
}