import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchArticleBySlug,
  clearCurrentArticle,
} from "../../features/articles/articleSlice.js";
import { getArticleImage as resolveArticleImage } from "../../utils/helper.js";

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getArticleImage = (article) =>
  resolveArticleImage(
    article,
    "https://placehold.co/1200x630/f5f5f5/171717?text=News+Desk"
  );

const getCategoryInfo = (article) => {
  if (typeof article?.category === "object" && article.category) {
    return {
      name: article.category.name || "General",
      slug: article.category.slug || article.category._id || "",
    };
  }
  return {
    name: "General",
    slug: typeof article?.category === "string" ? article.category : "",
  };
};

const normalizeTags = (tags) => {
  if (!tags) return [];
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
      .filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
};

const splitContentParagraphs = (content = "") =>
  String(content)
    .split(/\n\s*\n|\r\n\s*\r\n/)
    .map((block) => block.trim())
    .filter(Boolean);

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();

  const { currentArticle: article, loading, error } = useSelector(
    (state) => state.articles
  );

  useEffect(() => {
    if (slug) {
      dispatch(fetchArticleBySlug(slug));
    }

    return () => {
      dispatch(clearCurrentArticle());
    };
  }, [dispatch, slug]);

  if (loading && !article) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 py-4">
        <div className="h-4 w-32 bg-neutral-100 animate-pulse" />
        <div className="h-10 w-3/4 bg-neutral-100 animate-pulse" />
        <div className="h-5 w-full bg-neutral-100 animate-pulse" />
        <div className="aspect-video w-full bg-neutral-100 animate-pulse border border-neutral-200" />
        <div className="space-y-3 pt-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-4 w-full bg-neutral-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-2xl mx-auto my-10 border border-neutral-200 bg-white p-8 text-center space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Article Unavailable
        </p>
        <h1 className="text-2xl font-extrabold text-neutral-950">
          {error || "This story could not be found."}
        </h1>
        <p className="text-sm text-neutral-600">
          The article may have been moved, unpublished, or removed.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-block px-4 py-2 text-sm font-semibold bg-neutral-900 text-white hover:bg-neutral-800"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const categoryInfo = getCategoryInfo(article);
  const paragraphs = splitContentParagraphs(article.content);
  const tags = normalizeTags(article.tags);
  const authorName =
    article?.author?.fullName ||
    article?.author?.name ||
    article?.author?.username ||
    "Editorial Desk";

  return (
    <article className="max-w-4xl mx-auto space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-wider text-neutral-500 border-b border-neutral-200 pb-3">
        <div className="flex items-center gap-2">
          <Link to="/" className="hover:text-neutral-950">
            Home
          </Link>
          <span>/</span>
          {categoryInfo.slug ? (
            <Link
              to={`/category/${encodeURIComponent(categoryInfo.slug)}`}
              className="text-neutral-900 hover:underline"
            >
              {categoryInfo.name}
            </Link>
          ) : (
            <span className="text-neutral-900">{categoryInfo.name}</span>
          )}
        </div>

        <Link to="/" className="text-neutral-700 hover:text-neutral-950">
          ← All Stories
        </Link>
      </div>

      {/* Headline & Standfirst */}
      <header className="space-y-4">
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-neutral-950 leading-[1.15] tracking-tight">
          {article.title}
        </h1>

        {article.summary && (
          <p className="text-lg sm:text-xl text-neutral-600 leading-relaxed font-normal">
            {article.summary}
          </p>
        )}

        {/* Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-neutral-200 text-xs text-neutral-600">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-neutral-900">{authorName}</span>
            {formatDate(article.publishedAt || article.createdAt) && (
              <>
                <span>•</span>
                <time dateTime={article.publishedAt || article.createdAt}>
                  {formatDate(article.publishedAt || article.createdAt)}
                </time>
              </>
            )}
          </div>

          {typeof article.views === "number" && (
            <span className="font-medium text-neutral-500">
              {article.views.toLocaleString()} views
            </span>
          )}
        </div>
      </header>

      {/* Cover Image */}
      <figure className="space-y-2">
        <div className="aspect-video w-full overflow-hidden bg-neutral-100 border border-neutral-200">
          <img
            src={getArticleImage(article)}
            alt={article.title || "Article cover image"}
            className="w-full h-full object-cover"
          />
        </div>
        {article?.coverImage?.caption && (
          <figcaption className="text-xs text-neutral-500">
            {article.coverImage.caption}
          </figcaption>
        )}
      </figure>

      {/* Article Body */}
      <div className="space-y-5 text-base sm:text-[17px] leading-[1.8] text-neutral-800 pt-2">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))
        ) : (
          <p className="whitespace-pre-line">{article.content}</p>
        )}
      </div>

      {/* Tags Footer */}
      {tags.length > 0 && (
        <div className="pt-6 mt-6 border-t border-neutral-200 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 mr-1">
            Topics:
          </span>
          {tags.map((tag) => (
            <Link
              key={tag}
              to={`/search?q=${encodeURIComponent(tag)}`}
              className="px-2.5 py-1 text-xs font-medium bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}