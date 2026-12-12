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

/**
 * Compresses large raster images client-side before upload to keep multipart requests fast.
 */
export const compressImageFile = (
  file,
  { maxWidth = 1600, quality = 0.82, minBytesToCompress = 300 * 1024 } = {}
) =>
  new Promise((resolve) => {
    if (
      !(file instanceof File) ||
      !file.type.startsWith("image/") ||
      file.type === "image/gif" ||
      file.size <= minBytesToCompress
    ) {
      resolve(file);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetWidth = Math.max(1, Math.round(img.width * scale));
      const targetHeight = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const outputType = file.type === "image/png" ? "image/webp" : "image/jpeg";
      const baseName = file.name.replace(/\.[^.]+$/, "");
      const ext = outputType === "image/webp" ? "webp" : "jpg";

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], `${baseName}.${ext}`, {
              type: outputType,
              lastModified: Date.now(),
            })
          );
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
