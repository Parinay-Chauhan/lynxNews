import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchFeaturedArticles,
    fetchPublishedArticles,
} from "../../features/articles/articleSlice.js";
import { fetchCategories } from "../../features/categories/categorySlice.js";
import axiosInstance from "../../api/axiosInstance.js";
import { getArticleImage } from "../../utils/helper.js";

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

const getCategoryLabel = (article, fallback = "General") => {
    if (typeof article?.category === "object" && article.category?.name) {
        return article.category.name;
    }
    return fallback;
};

function ArticleCard({ article, compact = false }) {
    const slug = article?.slug || article?._id;

    return (
        <article className="group border border-neutral-200 bg-white flex flex-col">
            <Link
                to={`/article/${encodeURIComponent(slug)}`}
                className="block overflow-hidden bg-neutral-100 aspect-video"
            >
                <img
                    src={getArticleImage(article)}
                    alt={article?.title || "Article cover"}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
            </Link>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        <span>{getCategoryLabel(article)}</span>
                        <span>{formatDate(article?.publishedAt || article?.createdAt)}</span>
                    </div>

                    <h3
                        className={`font-bold text-neutral-900 group-hover:underline leading-snug ${compact ? "text-base line-clamp-2" : "text-lg line-clamp-2"
                            }`}
                    >
                        <Link to={`/article/${encodeURIComponent(slug)}`}>
                            {article?.title}
                        </Link>
                    </h3>

                    {!compact && article?.summary && (
                        <p className="text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                            {article.summary}
                        </p>
                    )}
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
                    <span>{article?.author?.fullName || article?.author?.name || "Editorial Team"}</span>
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
}

let cachedCategorySections = [];

export default function HomePage() {
    const dispatch = useDispatch();

    const {
        articles,
        featuredArticles,
        loading: articlesLoading,
        error: articlesError,
    } = useSelector((state) => state.articles);

    const { categories } = useSelector((state) => state.categories);
    const { user, role } = useSelector((state) => state.auth);
    const isAdmin = (role || user?.role) === "admin";

    const [categorySections, setCategorySections] = useState(cachedCategorySections);
    const [sectionsLoading, setSectionsLoading] = useState(false);

    useEffect(() => {
        dispatch(fetchFeaturedArticles(5));
        dispatch(fetchPublishedArticles({ page: 1, limit: 8 }));
        if (!categories.length) {
            dispatch(fetchCategories());
        }
    }, [dispatch, categories.length]);

    useEffect(() => {
        let isCancelled = false;

        const loadCategorySections = async () => {
            if (!categories.length) {
                setCategorySections([]);
                return;
            }

            setSectionsLoading(true);
            try {
                const selectedCategories = categories.slice(0, 4);
                const results = await Promise.all(
                    selectedCategories.map(async (cat) => {
                        const identifier = cat.slug || cat._id;
                        try {
                            const res = await axiosInstance.get(
                                `/articles/category/${encodeURIComponent(identifier)}`,
                                { params: { page: 1, limit: 4 } }
                            );
                            const payload = res.data?.data || res.data || {};
                            const items = Array.isArray(payload.articles)
                                ? payload.articles
                                : Array.isArray(payload)
                                    ? payload
                                    : [];
                            return { category: cat, articles: items };
                        } catch {
                            return { category: cat, articles: [] };
                        }
                    })
                );

                if (!isCancelled) {
                    const nonEmptySections = results.filter(
                        (section) => section.articles.length > 0
                    );
                    cachedCategorySections = nonEmptySections;
                    setCategorySections(nonEmptySections);
                }
            } finally {
                if (!isCancelled) {
                    setSectionsLoading(false);
                }
            }
        };

        loadCategorySections();

        return () => {
            isCancelled = true;
        };
    }, [categories]);

    const leadArticle = featuredArticles[0] || articles[0] || null;
    const sideFeatured =
        featuredArticles.length > 1
            ? featuredArticles.slice(1, 5)
            : articles.filter((item) => item._id !== leadArticle?._id).slice(0, 4);

    if (articlesLoading && !articles.length && !featuredArticles.length) {
        return (
            <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 h-80 bg-neutral-100 animate-pulse border border-neutral-200" />
                    <div className="lg:col-span-4 h-80 bg-neutral-100 animate-pulse border border-neutral-200" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="h-64 bg-neutral-100 animate-pulse border border-neutral-200"
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {isAdmin && (
                <div className="flex flex-wrap items-center justify-between gap-3 border border-neutral-200 bg-neutral-50 px-4 py-3">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                            Editorial Mode
                        </p>
                        <p className="text-sm text-neutral-700">
                            Publish a new story or manage existing coverage.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            to="/admin/articles/create"
                            className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider bg-neutral-900 text-white hover:bg-neutral-800 whitespace-nowrap"
                        >
                            + Create News
                        </Link>
                        <Link
                            to="/admin"
                            className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 whitespace-nowrap"
                        >
                            Dashboard
                        </Link>
                    </div>
                </div>
            )}

            {articlesError && (
                <div className="p-4 border border-red-300 bg-red-50 text-sm text-red-800">
                    {articlesError}
                </div>
            )}

            {/* Featured / Top Stories */}
            {leadArticle && (
                <section aria-labelledby="featured-heading" className="space-y-4">
                    <div className="flex items-center justify-between border-b-2 border-neutral-900 pb-2">
                        <h1
                            id="featured-heading"
                            className="text-lg sm:text-xl font-extrabold uppercase tracking-tight text-neutral-950"
                        >
                            Top Stories
                        </h1>
                        <span className="text-xs font-medium text-neutral-500">
                            Featured Coverage
                        </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Lead Story */}
                        <article className="lg:col-span-8 border border-neutral-200 bg-white group">
                            <Link
                                to={`/article/${encodeURIComponent(
                                    leadArticle.slug || leadArticle._id
                                )}`}
                                className="block aspect-video overflow-hidden bg-neutral-100"
                            >
                                <img
                                    src={getArticleImage(leadArticle)}
                                    alt={leadArticle.title || "Lead story"}
                                    fetchPriority="high"
                                    decoding="async"
                                    className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300"
                                />
                            </Link>
                            <div className="p-5 sm:p-6 space-y-3">
                                <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                    <span className="text-neutral-900">
                                        {getCategoryLabel(leadArticle, "Featured")}
                                    </span>
                                    <span>•</span>
                                    <span>
                                        {formatDate(
                                            leadArticle.publishedAt || leadArticle.createdAt
                                        )}
                                    </span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 group-hover:underline leading-tight">
                                    <Link
                                        to={`/article/${encodeURIComponent(
                                            leadArticle.slug || leadArticle._id
                                        )}`}
                                    >
                                        {leadArticle.title}
                                    </Link>
                                </h2>
                                {leadArticle.summary && (
                                    <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                                        {leadArticle.summary}
                                    </p>
                                )}
                            </div>
                        </article>

                        {/* Secondary Featured Stories */}
                        <div className="lg:col-span-4 border border-neutral-200 bg-white divide-y divide-neutral-200">
                            {sideFeatured.map((item, index) => {
                                const slug = item.slug || item._id;
                                return (
                                    <article key={item._id || slug} className="p-4 space-y-1.5">
                                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                                            <span>0{index + 1}</span>
                                            <span>•</span>
                                            <span>{getCategoryLabel(item)}</span>
                                        </div>
                                        <h3 className="text-base font-bold text-neutral-900 hover:underline leading-snug">
                                            <Link to={`/article/${encodeURIComponent(slug)}`}>
                                                {item.title}
                                            </Link>
                                        </h3>
                                        <p className="text-xs text-neutral-500">
                                            {formatDate(item.publishedAt || item.createdAt)}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Latest News */}
            <section aria-labelledby="latest-heading" className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-300 pb-2">
                    <h2
                        id="latest-heading"
                        className="text-lg sm:text-xl font-bold uppercase tracking-tight text-neutral-950"
                    >
                        Latest News
                    </h2>
                    <Link
                        to="/search"
                        className="text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:text-neutral-950"
                    >
                        All Articles →
                    </Link>
                </div>

                {articles.length ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {articles.map((article) => (
                            <ArticleCard key={article._id || article.slug} article={article} />
                        ))}
                    </div>
                ) : (
                    <div className="p-8 border border-neutral-200 bg-neutral-50 text-center text-sm text-neutral-600">
                        No published articles available yet.
                    </div>
                )}
            </section>

            {/* Category-Wise Sections */}
            {categorySections.map(({ category, articles: catArticles }) => {
                const slugOrId = category.slug || category._id;
                return (
                    <section
                        key={category._id || slugOrId}
                        aria-labelledby={`category-${slugOrId}`}
                        className="space-y-4"
                    >
                        <div className="flex items-center justify-between border-b border-neutral-300 pb-2">
                            <h2
                                id={`category-${slugOrId}`}
                                className="text-lg sm:text-xl font-bold uppercase tracking-tight text-neutral-950"
                            >
                                {category.name}
                            </h2>
                            <Link
                                to={`/category/${encodeURIComponent(slugOrId)}`}
                                className="text-xs font-semibold uppercase tracking-wider text-neutral-700 hover:text-neutral-950"
                            >
                                More in {category.name} →
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {catArticles.map((article) => (
                                <ArticleCard
                                    key={article._id || article.slug}
                                    article={article}
                                    compact
                                />
                            ))}
                        </div>
                    </section>
                );
            })}

            {sectionsLoading && !categorySections.length && (
                <div className="text-xs text-neutral-500">
                    Loading category sections...
                </div>
            )}
        </div>
    );
}