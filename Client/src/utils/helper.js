/**
 * Upgrades insecure Cloudinary HTTP URLs to HTTPS to prevent browser mixed-content warnings.
 */
export const ensureHttpsImageUrl = (url) => {
  if (typeof url !== "string") return "";
  return url
    .trim()
    .replace(/^http:\/\/res\.cloudinary\.com\//i, "https://res.cloudinary.com/");
};

/**
 * Extracts and normalizes an article's cover image URL with an optional fallback.
 */
export const getArticleImage = (
  article,
  fallback = "https://placehold.co/800x450/f5f5f5/171717?text=News+Desk"
) => {
  const rawUrl =
    article?.coverImage?.url ||
    (typeof article?.coverImage === "string" ? article.coverImage : "");
  const normalized = ensureHttpsImageUrl(rawUrl);
  return normalized || fallback;
};
