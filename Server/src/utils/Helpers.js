 const VALID_STATUSES = ["draft", "published", "archived"];
 const CREATE_ALLOWED_STATUSES = ["draft", "published"];

const normalizeTags = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) {
        return [...new Set(tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
    }
    if (typeof tags === "string") {
        return [
            ...new Set(
                tags
                    .split(",")
                    .map((t) => t.trim().toLowerCase())
                    .filter(Boolean)
            ),
        ];
    }
    return [];
};

const parseBoolean = (value, fallback = false) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
        if (value.toLowerCase() === "true") return true;
        if (value.toLowerCase() === "false") return false;
    }
    return fallback;
};

export {
    VALID_STATUSES,
    CREATE_ALLOWED_STATUSES,
    normalizeTags,
    parseBoolean
};