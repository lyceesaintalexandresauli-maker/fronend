import { useEffect, useMemo, useState } from "react";
import { mediaUrl } from "../api/client";
import { announcementsAPI } from "../api/services";
import AcademicHero from "../components/AcademicHero";

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg", ".avif"];

const isImagePath = (path = "") => {
  const normalizedPath = String(path).toLowerCase().split("?")[0];
  return IMAGE_EXTENSIONS.some((extension) => normalizedPath.endsWith(extension));
};

const getFileName = (path = "") => String(path).split("/").pop() || "Attachment";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await announcementsAPI.getAll();
        setAnnouncements(res.data || []);
      } catch (err) {
        console.error('Error loading announcements:', err);
        setError(err.response?.data?.error || 'Failed to load announcements');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const limited = useMemo(() => announcements.slice(0, 12), [announcements]);

  return (
    <main className="main">
      <AcademicHero
        title="Announcements"
        description="Important updates and notices from Lycee Saint Alexandre Sauli De Muhura."
      />

      <section className="container my-5">
        <article className="card border-0 shadow-sm mb-4 overflow-hidden" aria-labelledby="term-end-announcement-title">
          <div className="row g-0">
            <div
              className="col-md-4 position-relative d-flex align-items-center justify-content-center p-3"
              style={{ minHeight: "220px", background: "#fff7f0" }}
            >
              <img
                src="/assets/img/photos/noel.webp"
                className="img-fluid"
                alt="Santa Claus bringing Christmas gifts"
                loading="lazy"
                decoding="async"
                style={{ maxHeight: "250px", objectFit: "contain" }}
              />
              <img
                src="/assets/img/school-santa-cap.png"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                style={{
                  position: "absolute",
                  top: "12px",
                  right: "16px",
                  width: "52px",
                  height: "auto",
                  transform: "rotate(12deg)",
                  pointerEvents: "none",
                }}
              />
            </div>
            <div className="col-md-8">
              <div className="card-body p-4">
                <span className="badge text-bg-warning mb-2">Notice for parents and guardians</span>
                <h2 className="h4 card-title" id="term-end-announcement-title">
                  End of term: 18/12/2026
                </h2>
                <p className="text-muted small mb-3">
                  The school term concludes on <time dateTime="2026-12-18">Friday, 18 December 2026</time>.
                </p>
                <p className="card-text">
                  Dear parents and guardians, thank you for your trust, encouragement, and partnership throughout
                  this term. Your continued support plays an important part in each learner's progress and wellbeing.
                </p>
                <p className="card-text">
                  As the term comes to a close, we wish every learner and family a restful holiday. For information
                  about end-of-term reports or next-term arrangements, please contact the school office for official
                  details.
                </p>
                <p className="card-text mb-0">
                  <strong>Merry Christmas and a Happy New Year!</strong> May the season bring peace, joy, gratitude,
                  and hope to your homes. We wish our learners, families, staff, and friends a happy holiday season.
                </p>
              </div>
            </div>
          </div>
        </article>

        {loading && <p className="text-muted" role="status">Loading other announcements…</p>}
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <div className="row g-4">
          {loading ? null : limited.length > 0 ? (
            limited.map((announcement, index) => (
              <div className="col-md-6 col-lg-4" key={announcement.id} data-aos="fade-up" data-aos-delay={index * 100}>
                <div className="card h-100 shadow-sm">
                  {announcement.image_path && isImagePath(announcement.image_path) && (
                    <img
                      src={mediaUrl(announcement.image_path)}
                      className="card-img-top"
                      alt={announcement.title}
                      loading="lazy"
                      decoding="async"
                      style={{ height: "220px", objectFit: "cover" }}
                    />
                  )}
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{announcement.title}</h5>
                    <p className="card-text text-muted small mb-2">
                      {announcement.category || "General"} {announcement.created_at ? `• ${new Date(announcement.created_at).toLocaleDateString()}` : ""}
                    </p>
                    <p className="card-text">
                      {(announcement.content || "").replace(/<[^>]*>/g, "").slice(0, 180)}
                      {(announcement.content || "").length > 180 ? "..." : ""}
                    </p>
                    {announcement.image_path && !isImagePath(announcement.image_path) && (
                      <a
                        href={mediaUrl(announcement.image_path)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-auto d-flex align-items-center gap-3 rounded border border-dark bg-light px-3 py-3 text-decoration-none text-black shadow-sm"
                      >
                        <span
                          className="d-inline-flex align-items-center justify-content-center rounded bg-dark text-white"
                          style={{ width: "2.5rem", height: "2.5rem", flexShrink: 0 }}
                        >
                          <i className="bi bi-file-earmark-text fs-5" aria-hidden="true"></i>
                        </span>
                        <span className="text-break fw-semibold">{getFileName(announcement.image_path)}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12">
              <div className="alert alert-info">No announcements available.</div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
