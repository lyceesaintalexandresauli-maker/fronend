import { useEffect, useMemo, useRef, useState } from "react";
import { galleryAPI } from "../api/services";
import { mediaUrl } from "../api/client";
import Seo from "../components/Seo";
import AcademicHero from "../components/AcademicHero";

const PAGE_SIZE = 20;
const TRADE_FILTERS = [
  { code: "all", label: "All" },
  { code: "SWD", label: "SWD" },
  { code: "NIT", label: "NIT" },
  { code: "CSA", label: "CSA" },
  { code: "FAD", label: "FAD" },
  { code: "ACC", label: "ACC" },
];
const TRADE_CODES = TRADE_FILTERS.slice(1).map(({ code }) => code);

const bundledPhotoAssets = import.meta.glob("../assets/trade-gallery/*.jpg", {
  eager: true,
  import: "default",
  query: "?url",
});
const bundledPhotos = Object.entries(bundledPhotoAssets)
  .sort(([pathA], [pathB]) => pathA.localeCompare(pathB, undefined, { numeric: true }))
  .map(([path, media_path], index) => ({
    id: `bundled-photo-${path.split("/").pop()}`,
    title: `School photo ${String(index + 1).padStart(2, "0")}`,
    description: "A photograph from the Lycée Saint Alexandre Sauli school community.",
    media_path,
    media_type: "image",
    isBundled: true,
  }));

const getTradeCode = (item) => {
  const fields = [
    item?.trade_code,
    item?.program_code,
    item?.program,
    item?.trade,
    item?.trade_name,
    item?.department,
    item?.department_name,
    item?.class_level,
    item?.class,
    item?.category,
    item?.title,
    item?.description,
    item?.caption,
    item?.alt_text,
  ];

  for (const field of fields) {
    const value = String(field || "").trim().toUpperCase();
    if (/^L[345]SWD[A-B]?$|^SOD$/.test(value) || /(^|[^A-Z0-9])(SWD|SOD)(?![A-Z])/.test(value) || value.includes("SOFTWARE DEVELOPMENT")) return "SWD";
    if (/^L[345]NIT[A-B]?$/.test(value) || /(^|[^A-Z0-9])NIT(?![A-Z])/.test(value) || value.includes("NETWORKING") || value.includes("INTERNET TECHNOLOGY")) return "NIT";
    if (/^L[345]CSA$/.test(value) || /(^|[^A-Z0-9])CSA(?![A-Z])/.test(value) || value.includes("COMPUTER SYSTEMS") || value.includes("COMPUTER SYSTEMS AND ARCHITECTURE")) return "CSA";
    if (/^L[345]FAD$/.test(value) || /(^|[^A-Z0-9])FAD(?![A-Z])/.test(value) || value.includes("FASHION DESIGN")) return "FAD";
    if (/^S[456]ACC$/.test(value) || /(^|[^A-Z0-9])ACC(?![A-Z])/.test(value) || value.includes("ACCOUNTING")) return "ACC";
    if (TRADE_CODES.includes(value)) return value;
  }
  return "";
};

const itemDescription = (item) =>
  item.description || item.caption || item.content ||
  item.alt_text ||
  (item.media_type === "video"
    ? "A video from the Lycée Saint Alexandre Sauli school community."
    : "A photograph from the Lycée Saint Alexandre Sauli school community.");
const itemAltText = (item) => item.alt_text || itemDescription(item);
const itemTitle = (item, index = 0) =>
  item.title || `${item.media_type === "video" ? "School video" : "School photo"} ${index + 1}`;
const itemMediaUrl = (item) => item.isBundled ? item.media_path : mediaUrl(item.media_path);

export default function GalleryPage() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTrade, setActiveTrade] = useState("all");
  const [mediaFilter, setMediaFilter] = useState("image");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showMoreButton, setShowMoreButton] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const loadMoreSentinel = useRef(null);

  useEffect(() => {
    let alive = true;
    galleryAPI.getAll()
      .then(({ data }) => {
        const backendItems = Array.isArray(data) ? data : data?.items;
        if (!Array.isArray(backendItems)) {
          throw new Error("The gallery service returned an invalid response.");
        }

        if (alive) {
          const backendImageNames = new Set(
            backendItems
              .filter((item) => item?.media_type === "image" && item.media_path)
              .map((item) => String(item.media_path).split(/[\\/]/).pop().toLocaleLowerCase())
          );
          setGallery([
            ...backendItems,
            ...bundledPhotos.filter((photo) => {
              const fileName = photo.id.slice("bundled-photo-".length).toLocaleLowerCase();
              return !backendImageNames.has(fileName);
            }),
          ]);
        }
      })
      .catch((err) => {
        console.error("Error loading gallery:", err);
        if (alive) {
          setGallery(bundledPhotos);
          setError(true);
        }
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const filteredItems = useMemo(() => gallery.filter((item) => {
    const matchesTrade = activeTrade === "all" || getTradeCode(item) === activeTrade;
    const matchesMedia = mediaFilter === "all" || item.media_type === mediaFilter;
    return matchesTrade && matchesMedia;
  }), [activeTrade, gallery, mediaFilter]);
  const visibleItems = filteredItems.slice(0, visibleCount);
  const lightboxPhotos = useMemo(
    () => filteredItems.filter((item) => item.media_type === "image"),
    [filteredItems]
  );
  const activePhoto = lightboxIndex === null ? null : lightboxPhotos[lightboxIndex];

  useEffect(() => {
    const sentinel = loadMoreSentinel.current;
    if (!sentinel || visibleItems.length >= filteredItems.length) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setShowMoreButton(true);
    }, { rootMargin: "100px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [filteredItems.length, visibleItems.length]);

  useEffect(() => {
    if (lightboxIndex === null && !selectedVideo) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
        setSelectedVideo(null);
      } else if (lightboxIndex !== null && event.key === "ArrowRight") {
        setLightboxIndex((index) => (index + 1) % lightboxPhotos.length);
      } else if (lightboxIndex !== null && event.key === "ArrowLeft") {
        setLightboxIndex((index) => (index - 1 + lightboxPhotos.length) % lightboxPhotos.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, lightboxPhotos.length, selectedVideo]);

  const selectTrade = (trade) => {
    setActiveTrade(trade);
    setMediaFilter("image");
    setVisibleCount(PAGE_SIZE);
    setShowMoreButton(false);
    setLightboxIndex(null);
  };
  const selectMedia = (type) => {
    setMediaFilter(type);
    setVisibleCount(PAGE_SIZE);
    setShowMoreButton(false);
    setLightboxIndex(null);
  };
  const openPhoto = (photo) => {
    setLightboxIndex(lightboxPhotos.findIndex((item) => item === photo));
  };

  if (loading) {
    return (
      <main className="main">
        <section className="section py-5">
          <div className="container text-center">
            <div className="spinner-border text-primary" role="status" />
            <p className="mt-3">Opening the school memories…</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="main trade-gallery-page">
      <Seo
        title="Gallery - Lycee Saint Alexandre Sauli de Muhura"
        description="Browse school life and trade photos from Lycée Saint Alexandre Sauli de Muhura."
        path="/gallery"
      />
      <AcademicHero
        title="Memories we share"
        eyebrow="OUR SCHOOL, IN MOMENTS"
        description="Explore school life and the work of our students, one moment at a time."
      />

      <section className="gallery-collection container" aria-labelledby="gallery-heading">
        <div className="gallery-page-heading">
          <div>
            <span className="gallery-kicker">THE COLLECTION</span>
            <h2 id="gallery-heading">Explore the gallery</h2>
            <p>Browse school memories or filter photos by trade.</p>
          </div>
          <span className="gallery-result-count" aria-live="polite">
            {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="gallery-filter-block">
          <span className="gallery-filter-label">Trades &amp; classes</span>
          <div className="gallery-filters" role="group" aria-label="Filter photos by trade">
            {TRADE_FILTERS.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                className={activeTrade === code ? "active" : ""}
                aria-pressed={activeTrade === code}
                onClick={() => selectTrade(code)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="gallery-media-filters" role="group" aria-label="Filter by media type">
            {[["all", "Everything"], ["image", "Photos"], ["video", "Videos"]].map(([type, label]) => (
              <button
                key={type}
                type="button"
                className={mediaFilter === type ? "active" : ""}
                aria-pressed={mediaFilter === type}
                onClick={() => selectMedia(type)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="gallery-offline-notice" role="status">
            The online gallery is unavailable. Showing the photos included with this website.
          </div>
        )}
        {filteredItems.length === 0 && (
          <div className="gallery-no-items">
            <i className="bi bi-images" aria-hidden="true" />
            <h3>No photos in this collection yet</h3>
            <p>
              {activeTrade === "all"
                ? `There are no ${mediaFilter === "video" ? "videos" : "photos"} to show right now.`
                : mediaFilter === "video"
                  ? `No ${activeTrade} videos are tagged for this trade yet.`
                  : `No ${activeTrade} photos are tagged for this trade yet. Untagged school photos are available under All.`}
            </p>
          </div>
        )}

        <div className="gallery-grid">
          {visibleItems.map((item, index) => {
            const trade = getTradeCode(item);
            const isPhoto = item.media_type === "image";
            return (
              <button
                type="button"
                key={`${trade || "gallery"}-${item.id || item.media_path || index}`}
                className="gallery-card"
                onClick={() => isPhoto ? openPhoto(item) : setSelectedVideo(item)}
                aria-label={`${isPhoto ? "View photo" : "Play video"}: ${itemTitle(item, index)}`}
              >
                {isPhoto
                  ? <img src={itemMediaUrl(item)} alt={itemAltText(item)} loading="lazy" decoding="async" />
                  : <video src={mediaUrl(item.media_path)} aria-label={item.title || "School video"} muted preload="metadata" />}
                <span className="gallery-card-badge">{trade || (isPhoto ? "PHOTO" : "VIDEO")}</span>
                <span className="gallery-card-copy">
                  <strong>{itemTitle(item, index)}</strong>
                  <small>{itemDescription(item)}</small>
                </span>
                <span className="gallery-card-open" aria-hidden="true">
                  <i className={`bi ${isPhoto ? "bi-arrows-fullscreen" : "bi-play-fill"}`} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="gallery-more-area">
          {showMoreButton && visibleItems.length < filteredItems.length && (
            <button
              type="button"
              className="gallery-more-button"
              onClick={() => {
                setVisibleCount((count) => count + PAGE_SIZE);
                setShowMoreButton(false);
              }}
            >
              More
              <i className="bi bi-arrow-down" aria-hidden="true" />
            </button>
          )}
          <div ref={loadMoreSentinel} className="gallery-load-sentinel" aria-hidden="true" />
        </div>
      </section>

      {activePhoto && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${lightboxIndex + 1} of ${lightboxPhotos.length}`}
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            className="gallery-lightbox-close"
            aria-label="Close photo"
            onClick={() => setLightboxIndex(null)}
          >
            <i className="bi bi-x-lg" />
          </button>
          {lightboxPhotos.length > 1 && (
            <button
              type="button"
              className="gallery-lightbox-nav gallery-lightbox-prev"
              aria-label="Previous photo"
              onClick={(event) => {
                event.stopPropagation();
                setLightboxIndex((index) => (index - 1 + lightboxPhotos.length) % lightboxPhotos.length);
              }}
            >
              <i className="bi bi-arrow-left" />
            </button>
          )}
          <figure className="gallery-lightbox-content" onClick={(event) => event.stopPropagation()}>
            <img src={itemMediaUrl(activePhoto)} alt={itemAltText(activePhoto)} decoding="async" />
            <figcaption>
              <span>{getTradeCode(activePhoto) || "SCHOOL LIFE"}</span>
              <strong>{itemTitle(activePhoto, lightboxIndex)}</strong>
              <small>{lightboxIndex + 1} / {lightboxPhotos.length}</small>
            </figcaption>
          </figure>
          {lightboxPhotos.length > 1 && (
            <button
              type="button"
              className="gallery-lightbox-nav gallery-lightbox-next"
              aria-label="Next photo"
              onClick={(event) => {
                event.stopPropagation();
                setLightboxIndex((index) => (index + 1) % lightboxPhotos.length);
              }}
            >
              <i className="bi bi-arrow-right" />
            </button>
          )}
        </div>
      )}

      {selectedVideo && (
        <div
          className="gallery-video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={itemTitle(selectedVideo)}
          onClick={() => setSelectedVideo(null)}
        >
          <div className="gallery-video-dialog" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="gallery-video-close"
              aria-label="Close video"
              onClick={() => setSelectedVideo(null)}
            >
              <i className="bi bi-x-lg" />
            </button>
            <video src={mediaUrl(selectedVideo.media_path)} controls autoPlay />
            <h3>{itemTitle(selectedVideo)}</h3>
            <p>{itemDescription(selectedVideo)}</p>
          </div>
        </div>
      )}
    </main>
  );
}
