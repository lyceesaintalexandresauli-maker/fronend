export const formatDate = (dateStr) => {
  if (!dateStr) return "No date";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { 
    year: "numeric", 
    month: "long", 
    day: "numeric" 
  });
};

export const getContentRows = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.rows)) return payload.rows;
  return [];
};

export const getContentSections = (payload) => {
  if (payload && typeof payload === "object" && !Array.isArray(payload?.sections) && payload?.sections) {
    return payload.sections;
  }

  const rows = getContentRows(payload);
  return rows.reduce((acc, item) => {
    if (item?.section) acc[item.section] = item;
    return acc;
  }, {});
};

const getVideoStartSeconds = (url) => {
  const value = url.searchParams.get("start") || url.searchParams.get("t");
  if (!value) return 0;

  const numericValue = Number(value);
  if (Number.isFinite(numericValue) && numericValue >= 0) return Math.floor(numericValue);

  const match = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  if (!match || !match[0]) return 0;

  return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
};

export const getVideoEmbedUrl = (value, { autoplay = false, origin = "" } = {}) => {
  if (!value) return null;

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase().replace(/^www\./, "");

    if (hostname === "youtube.com" || hostname === "m.youtube.com" || hostname === "youtube-nocookie.com" || hostname === "youtu.be") {
      const videoId = hostname === "youtu.be"
        ? url.pathname.split("/").filter(Boolean)[0]
        : url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|live|shorts)\/([^/]+)/)?.[1];
      if (!/^[\w-]{11}$/.test(videoId || "")) return null;

      const params = new URLSearchParams();
      const start = getVideoStartSeconds(url);
      if (start > 0) params.set("start", String(start));
      if (autoplay) params.set("autoplay", "1");
      params.set("rel", "0");
      if (origin) params.set("origin", origin);

      return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
    }

    if (hostname === "vimeo.com" || hostname === "player.vimeo.com") {
      const videoId = url.pathname.match(/\/(?:video\/)?(\d+)/)?.[1];
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }
  } catch {
    return null;
  }

  return null;
};

