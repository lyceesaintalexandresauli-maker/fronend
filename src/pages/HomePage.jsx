import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../api/client";
import { eventsAPI, announcementsAPI, contentAPI, departmentsAPI } from "../api/services";
import Seo from "../components/Seo";
import HeroTypingText from "../components/HeroTypingText";
import "./HomePage.css";
import "./HomePage.design.css";

const slides = [
  { src: "/assets/img/photos/sod0.jpg", alt: "Software Development students seated in class" },
  { src: "/assets/img/photos/nit1.jpg", alt: "Networking students seated at computers in class" },
  { src: "/assets/img/photos/sod3.jpg", alt: "Software Development students learning at computers" },
  { src: "/assets/img/photos/sod1.jpg", alt: "Software Development students seated at computers in class" },
  { src: "/assets/img/photos/sod2.jpg", alt: "Software Development students working together in class" },
  { src: "/assets/img/photos/sod10.jpg", alt: "Software Development students seated together in class" },
  { src: "/assets/img/photos/csa3.jpg", alt: "Computer Systems and Architecture students learning about hardware in class" },
];

const trades = [
  { code: "ACC", icon: "bi-calculator", name: "Accounting and Business", description: "The Accounting Department equips students with practical and theoretical skills in financial management and business.", href: "/acc" },
  { code: "CSA", icon: "bi-cpu", name: "Computer System and Architecture", description: "Learn how computer systems work, from hardware and software to servicing and support.", href: "/csa" },
  { code: "FAD", icon: "bi-palette", name: "Fashion Design", description: "Build creative skills in clothing, accessories, and footwear design.", href: "/fad" },
  { code: "SOD", icon: "bi-code-slash", name: "Software Development", description: "Learn programming and build useful software for real world needs.", href: "/sod" },
  { code: "NIT", icon: "bi-wifi", name: "Networking and Internet Technology", description: "Develop practical skills in networks, connectivity, and internet technology.", href: "/nit" },
];

const videos = {
  presentation: { id: "KLHB4piLkFM", start: 3 },
  history: { id: "HAD2wAsw_I8", start: 69 },
};

const getDate = (value) => value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).toUpperCase() : "SCHOOL";
const getYouTubeEmbedUrl = ({ id, start }) => `https://www.youtube-nocookie.com/embed/${id}?start=${start}&autoplay=1&rel=0`;
const getYouTubeThumbnailUrl = ({ id }) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
const getCalendarParts = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return { day: "--", month: "TBA" };
  return {
    day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
  };
};
const getAnnouncementText = (value) => String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const isAnnouncementImage = (path = "") => /\.(jpe?g|png|gif|webp|bmp|svg|avif)(?:[?#].*)?$/i.test(path);
const getEventVideo = (event) => event.video_url || event.video_path || event.video || event.media_url
  || (/\.(mp4|webm|ogg|avi|mov|mkv)(\?.*)?$/i.test(event.image_path || "") ? event.image_path : "");
const getEventAudio = (event) => event.audio_url || event.audio_path || event.audio
  || (/\.(mp3|wav|ogg|m4a|aac|flac)(\?.*)?$/i.test(event.image_path || "") ? event.image_path : "");

function HomeEventMedia({ event }) {
  const video = getEventVideo(event);
  const audio = getEventAudio(event);
  if (video) {
    return <video className="home-event-video" controls playsInline preload="metadata" src={mediaUrl(video)}>Your browser does not support video playback.</video>;
  }
  if (audio) {
    return <div className="home-event-audio"><i className="bi bi-soundwave" /><audio controls preload="metadata" src={mediaUrl(audio)}>Your browser does not support audio playback.</audio></div>;
  }
  if (event.image_path) {
    return <img src={(event.image_data || event.image_path || "").startsWith("data:") ? (event.image_data || event.image_path) : mediaUrl(event.image_data || event.image_path)} alt={event.title || "School event"} loading="lazy" decoding="async" />;
  }
  return <span className="home-event-placeholder"><i className="bi bi-calendar-event" /></span>;
}

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [latestAnnouncement, setLatestAnnouncement] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [content, setContent] = useState({});
  const [slide, setSlide] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 3000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!activeVideo) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setActiveVideo(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeVideo]);

  useEffect(() => {
    let active = true;
    let loadingAnnouncement = false;
    const loadLatestAnnouncement = async () => {
      if (loadingAnnouncement || document.visibilityState === "hidden") return;
      loadingAnnouncement = true;
      try {
        const { data } = await announcementsAPI.getAll();
        if (!active) return;
        const items = Array.isArray(data)
          ? data
          : Array.isArray(data?.announcements)
            ? data.announcements
            : Array.isArray(data?.data)
              ? data.data
              : [];
        const getTimestamp = (item) => {
          const value = item.created_at || item.published_at || item.updated_at || item.date;
          if (!value) return null;
          const timestamp = new Date(value).getTime();
          return Number.isFinite(timestamp) ? timestamp : null;
        };
        const newest = items.reduce((latest, item) => {
          if (!latest) return item;
          const itemTime = getTimestamp(item);
          const latestTime = getTimestamp(latest);
          return itemTime !== null && (latestTime === null || itemTime > latestTime) ? item : latest;
        }, null);
        setLatestAnnouncement(newest);
      } catch (error) {
        console.error("Failed to load the latest announcement:", error);
      } finally {
        loadingAnnouncement = false;
      }
    };

    Promise.all([
      eventsAPI.getAll().catch(() => ({ data: [] })),
      departmentsAPI.getAll().catch(() => ({ data: [] })),
      contentAPI.getGrouped().catch(() => ({ data: {} })),
    ]).then(([eventRes, departmentRes, contentRes]) => {
      if (!active) return;
      const newestFirst = (items, dateKey = "created_at") => [...(items || [])].sort((a, b) => new Date(b[dateKey] || b.created_at || 0) - new Date(a[dateKey] || a.created_at || 0));
      let localEvents = [];
      try { localEvents = JSON.parse(window.localStorage.getItem("school_frontend_events_v1") || "[]"); } catch { localEvents = []; }
      const mergedEvents = [...localEvents, ...(eventRes.data || []).filter((event) => !localEvents.some((local) => String(local.id) === String(event.id)))];
      setEvents(newestFirst(mergedEvents, "date").slice(0, 3));
      setDepartments(departmentRes.data || []);
      setContent(contentRes.data || {});
    });
    loadLatestAnnouncement();
    const refreshTimer = window.setInterval(loadLatestAnnouncement, 15000);
    window.addEventListener("focus", loadLatestAnnouncement);
    document.addEventListener("visibilitychange", loadLatestAnnouncement);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", loadLatestAnnouncement);
      document.removeEventListener("visibilitychange", loadLatestAnnouncement);
    };
  }, []);

  const about = content.about?.[0];
  const announcementText = getAnnouncementText(latestAnnouncement?.content);
  const announcementImage = latestAnnouncement?.image_path && isAnnouncementImage(latestAnnouncement.image_path);
  const announcementDate = latestAnnouncement?.created_at
    || latestAnnouncement?.published_at
    || latestAnnouncement?.updated_at
    || latestAnnouncement?.date;
  const programCards = [
    ...trades.filter((trade) => ["SOD", "NIT"].includes(trade.code)).map((trade) => ({
      ...trade,
      image: trade.code === "SOD" ? "/assets/img/photos/sod0.jpg" : "/assets/img/photos/nit1.jpg",
    })),
    {
      code: "GEN",
      icon: "bi-mortarboard",
      name: "General Education",
      description: "Build a strong foundation through a broad, balanced secondary education.",
      href: "/academic",
      image: "/assets/img/photos/acc2.jpg",
    },
  ].map((trade) => {
    const department = departments.find((item) => `${item.code || ""} ${item.name || ""}`.toLowerCase().includes(trade.code.toLowerCase()));
    return {
      ...trade,
      description: department?.description || trade.description,
    };
  });
  const newsItems = [
    ...(latestAnnouncement ? [{
      id: "announcement",
      kind: "announcement",
      title: latestAnnouncement.title || "Latest announcement",
      date: announcementDate,
      image: announcementImage ? latestAnnouncement.image_path : "",
      description: announcementText,
      href: "/announcements",
    }] : []),
    ...events.map((event) => ({
      id: `event-${event.id || event.title}`,
      kind: "event",
      title: event.title || "School event",
      date: event.date || event.created_at,
      image: event.image_data || event.image_path || "",
      description: event.description || "",
      href: "/events",
      event,
    })),
  ].slice(0, 3);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingEvents = events
    .filter((event) => {
      const value = event.date || event.start_date;
      const timestamp = value ? new Date(value).getTime() : NaN;
      return Number.isFinite(timestamp) && timestamp >= today.getTime();
    })
    .sort((a, b) => new Date(a.date || a.start_date) - new Date(b.date || b.start_date))
    .slice(0, 2);
  const aboutText = about?.content?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
    || "Lycée St Alexandre Sauli de Muhura is a Catholic secondary school run by the Barnabite Fathers, committed to providing holistic education, moral values, and practical skills to help students build a better future.";

  return (
    <main className="home-page sauli-home">
      <Seo title="Home" description="Quality education, moral formation, and practical training for future leaders at Lycée Saint Alexandre Sauli de Muhura." path="/" />

      <section className="sauli-hero" aria-label="Welcome to Lycée Saint Alexandre Sauli de Muhura">
        <img className="sauli-hero__image" src={slides[slide].src} alt={slides[slide].alt} fetchPriority={slide === 0 ? "high" : "auto"} decoding="async" />
        <div className="sauli-hero__shade" />
        <img className="sauli-hero__saint" src="/assets/img/sauli1.jfif" alt="" aria-hidden="true" />
        <div className="sauli-container sauli-hero__content">
          <HeroTypingText text="Discipline · Travail · Réussite" className="sauli-eyebrow" />
          <h1>Building Skills.<br /><span>Shaping Futures.</span></h1>
          <p>Lycée Saint Alexandre Sauli de Muhura is committed to quality education, strong values, and academic excellence.</p>
          <div className="sauli-hero__actions">
            <Link className="sauli-button" to="/about">Explore Our School <i className="bi bi-arrow-right" /></Link>
            <Link className="sauli-button sauli-button--outline" to="/academic">Admissions <i className="bi bi-arrow-right" /></Link>
            <button className="sauli-button sauli-button--ghost" type="button" onClick={() => setActiveVideo("presentation")}><i className="bi bi-play-circle" /> Watch Presentation</button>
          </div>
        </div>
        <button className="sauli-slide-arrow sauli-slide-arrow--previous" type="button" aria-label="Previous slide" onClick={() => setSlide((current) => (current + slides.length - 1) % slides.length)}>
          <span aria-hidden="true" />
        </button>
        <button className="sauli-slide-arrow sauli-slide-arrow--next" type="button" aria-label="Next slide" onClick={() => setSlide((current) => (current + 1) % slides.length)}>
          <span aria-hidden="true" />
        </button>
        <div className="sauli-hero__dots" aria-label="Hero slides">
          {slides.map((item, index) => (
            <button key={item.src} type="button" className={index === slide ? "is-active" : ""} aria-label={`Show slide ${index + 1}`} aria-pressed={index === slide} onClick={() => setSlide(index)} />
          ))}
        </div>
      </section>

      <section className="sauli-highlights" aria-label="What makes our school special">
        <div className="sauli-container sauli-highlights__grid">
          <article><i className="bi bi-people-fill" /><div><strong>Students</strong><span>Learning with purpose</span></div></article>
          <article><i className="bi bi-person-workspace" /><div><strong>Qualified Teachers</strong><span>Guidance that inspires</span></div></article>
          <article><i className="bi bi-trophy-fill" /><div><strong>Academic Programs</strong><span>Skills for the future</span></div></article>
          <article><i className="bi bi-bank" /><div><strong>Catholic Identity</strong><span>Faith and formation</span></div></article>
        </div>
      </section>

      <section className="sauli-container sauli-feature-row">
        <article className="sauli-story-card">
          <button className="sauli-story-card__poster" type="button" onClick={() => setActiveVideo("history")} aria-label="Watch the school history video">
            <img className="sauli-story-card__thumbnail" src={getYouTubeThumbnailUrl(videos.history)} alt="" loading="lazy" decoding="async" />
            <span className="sauli-story-card__play"><i className="bi bi-play-fill" /></span>
            <span className="sauli-story-card__caption"><i className="bi bi-camera-video-fill" /> Watch Our History</span>
          </button>
          <div className="sauli-story-card__copy">
            <span className="sauli-label">Our history</span>
            <h2>Discover Our Journey</h2>
            <p>{aboutText}</p>
            <div className="sauli-story-card__actions">
              <button className="sauli-button" type="button" onClick={() => setActiveVideo("history")}>Watch the Video <i className="bi bi-arrow-right" /></button>
              <Link className="sauli-text-link" to="/about">Learn more <i className="bi bi-arrow-right" /></Link>
            </div>
          </div>
        </article>

        <section className="sauli-programs-card" aria-labelledby="sauli-programs-heading">
          <div className="sauli-section-heading">
            <span className="sauli-heading-mark" />
            <div><span className="sauli-label">Learn and grow</span><h2 id="sauli-programs-heading">Our Academic Programs</h2></div>
          </div>
          <div className="sauli-program-grid">
            {programCards.map((program) => (
              <Link className="sauli-program" to={program.href} key={program.code}>
                <span className="sauli-program__image" style={{ backgroundImage: `url("${program.image}")` }} aria-hidden="true" />
                <span className="sauli-program__icon" aria-hidden="true">
                  {program.code === "SOD" ? "</>" : program.code === "NIT" ? "⌁" : "▤"}
                </span>
                <strong>{program.name}</strong>
                <span>Explore program <i className="bi bi-arrow-up-right" /></span>
              </Link>
            ))}
          </div>
        </section>
      </section>

      <section className="sauli-container sauli-news" aria-label="Latest news and upcoming events">
        <div className="sauli-news__columns">
          <section aria-labelledby="sauli-news-heading">
            <div className="sauli-news__header">
              <div className="sauli-section-heading">
                <span className="sauli-heading-mark" />
                <div><span className="sauli-label">From our community</span><h2 id="sauli-news-heading">Latest News</h2></div>
              </div>
              <Link className="sauli-button sauli-button--outline" to="/events">View All News <i className="bi bi-arrow-right" /></Link>
            </div>
            <div className="sauli-news__grid">
              {newsItems.map((item) => {
                const eventVideo = item.kind === "event" && (getEventVideo(item.event) || getEventAudio(item.event));
                const imageUrl = item.image
                  ? item.image.startsWith("data:") ? item.image : mediaUrl(item.image)
                  : "";
                return (
                  <article className="sauli-news-card" key={item.id}>
                    <div className="sauli-news-card__media">
                      {eventVideo ? <HomeEventMedia event={item.event} /> : imageUrl ? <img src={imageUrl} alt="" loading="lazy" decoding="async" /> : <span className="sauli-news-card__placeholder"><i className={`bi ${item.kind === "announcement" ? "bi-megaphone" : "bi-calendar-event"}`} /></span>}
                    </div>
                    <div className="sauli-news-card__copy">
                      <time dateTime={item.date || undefined}><i className="bi bi-calendar3" /> {getDate(item.date)}</time>
                      <h3><Link to={item.href}>{item.title}</Link></h3>
                      {item.description && <p>{item.description}</p>}
                      <Link className="sauli-text-link" to={item.href}>Read More <i className="bi bi-arrow-right" /></Link>
                    </div>
                  </article>
                );
              })}
              {newsItems.length === 0 && <p className="sauli-news__empty">School news and events will appear here.</p>}
            </div>
          </section>

          <section className="sauli-upcoming" aria-labelledby="sauli-upcoming-heading">
            <div className="sauli-news__header">
              <div className="sauli-section-heading">
                <span className="sauli-heading-mark" />
                <div><span className="sauli-label">Mark your calendar</span><h2 id="sauli-upcoming-heading">Upcoming Events</h2></div>
              </div>
              <Link className="sauli-button sauli-button--outline" to="/events">View Calendar <i className="bi bi-arrow-right" /></Link>
            </div>
            <div className="sauli-upcoming__list">
              {upcomingEvents.map((event) => {
                const date = event.date || event.start_date;
                const calendar = getCalendarParts(date);
                return (
                  <Link className="sauli-upcoming-card" to="/events" key={event.id || event.title}>
                    <time dateTime={date || undefined}><strong>{calendar.day}</strong><small>{calendar.month}</small></time>
                    <span><strong>{event.title || "School event"}</strong><small>{event.description || "Join our school community."}</small></span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                );
              })}
              {upcomingEvents.length === 0 && <p className="sauli-news__empty">No upcoming events are scheduled yet.</p>}
            </div>
          </section>
        </div>
      </section>

      <section className="sauli-join">
        <div className="sauli-container sauli-join__content">
          <span className="sauli-join__icon"><i className="bi bi-mortarboard" /></span>
          <div><h2>Join Our School Family</h2><p>Together, let’s build a brighter future.</p></div>
          <Link className="sauli-button sauli-button--light" to="/contact">Contact Us <i className="bi bi-arrow-right" /></Link>
        </div>
      </section>

      {activeVideo && videos[activeVideo] && (
        <div className="sauli-video-backdrop" role="presentation" onClick={() => setActiveVideo(null)}>
          <section className="sauli-video-dialog" role="dialog" aria-modal="true" aria-labelledby="sauli-video-title" onClick={(event) => event.stopPropagation()}>
            <div className="sauli-video-dialog__header">
              <h2 id="sauli-video-title">{activeVideo === "presentation" ? "School Presentation" : "Lycée Saint Alexandre Sauli de Muhura — Our History"}</h2>
              <button type="button" className="sauli-video-dialog__close" aria-label="Close video" onClick={() => setActiveVideo(null)}><i className="bi bi-x-lg" /></button>
            </div>
            <iframe
              key={activeVideo}
              title={activeVideo === "presentation" ? "School Presentation" : "Lycée Saint Alexandre Sauli de Muhura — Our History"}
              src={getYouTubeEmbedUrl(videos[activeVideo])}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </section>
        </div>
      )}
    </main>
  );
}
