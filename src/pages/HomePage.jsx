import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../api/client";
import { eventsAPI, announcementsAPI, contentAPI, departmentsAPI, galleryAPI } from "../api/services";
import Seo from "../components/Seo";
import HeroTypingText from "../components/HeroTypingText";
import { bundledPhotos, mergeGalleryItems } from "../utils/galleryImages";
import "./HomePage.css";

const trades = [
  { code: "ACC", name: "Accounting and Business", description: "The Accounting Department equips students with practical and theoretical skills in financial management and business.", image: "/assets/img/acc1_resized.jpg", href: "/acc" },
  { code: "CSA", name: "Computer System and Architecture", description: "Learn how computer systems work, from hardware and software to servicing and support.", image: "/assets/img/photos/csa3.jpg", href: "/csa" },
  { code: "FAD", name: "Fashion Design", description: "Build creative skills in clothing, accessories, and footwear design.", image: "/assets/img/fad2_resized.jpg", href: "/fad" },
  { code: "SOD", name: "Software Development", description: "Learn programming and build useful software for real world needs.", image: "/assets/img/photos/sod4.jpg", href: "/sod" },
  { code: "NIT", name: "Networking and Internet Technology", description: "Develop practical skills in networks, connectivity, and internet technology.", image: "/assets/img/photos/nit1.jpg", href: "/nit" },
];

const values = [
  ["bi-clipboard-data", "Technical Excellence", "Quality training in ICT, Fashion Design, and related skills."],
  ["bi-gem", "Discipline & Integrity", "We mold students into confident, disciplined, responsible citizens."],
  ["bi-book", "Faith & Moral Formation", "Daily spiritual guidance from the Barnabite Fathers."],
  ["bi-people-fill", "Holistic Development", "Academic, moral, cultural, and practical training for life."],
];

const quickLinks = [
  ["bi-mortarboard", "Our Programs", "Quality education with technical and vocational training.", "/academic", "Learn More"],
  ["bi-calendar-event", "News & Events", "Stay informed about school activities.", "/events", "View News"],
  ["bi-people-fill", "Our Teachers", "Meet our dedicated teachers.", "/trainers", "Meet Our Staff"],
  ["bi-file-earmark-text", "Portal", "Access student examination records or sign in securely.", "/results", "Open Portal"],
];

const getDate = (value) => value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).toUpperCase() : "SCHOOL";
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
  const [galleryItems, setGalleryItems] = useState(bundledPhotos);
  const [slide, setSlide] = useState(0);
  const [galleryOffset, setGalleryOffset] = useState(0);
  const galleryPhotos = useMemo(
    () => galleryItems.filter((item) => item?.media_type === "image" && item.media_path),
    [galleryItems]
  );
  const slides = useMemo(
    () => galleryPhotos.map((photo) => ({
      src: photo.isBundled ? photo.media_path : mediaUrl(photo.media_path),
      alt: photo.alt_text || photo.description || photo.caption || photo.title || "School gallery photo",
    })),
    [galleryPhotos]
  );
  const showcasePhotos = useMemo(() => {
    const count = Math.min(6, galleryPhotos.length);
    return Array.from({ length: count }, (_, index) => galleryPhotos[(galleryOffset + index) % galleryPhotos.length]);
  }, [galleryOffset, galleryPhotos]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || slides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % slides.length);
      if (galleryPhotos.length > 6) {
        setGalleryOffset((current) => (current + 1) % galleryPhotos.length);
      }
    }, 4500);
    return () => window.clearInterval(timer);
  }, [galleryPhotos.length, slides.length]);

  useEffect(() => {
    let active = true;
    galleryAPI.getAll()
      .then(({ data }) => {
        const backendItems = Array.isArray(data) ? data : data?.items;
        if (!Array.isArray(backendItems)) {
          throw new Error("The gallery service returned an invalid response.");
        }
        if (active) setGalleryItems(mergeGalleryItems(backendItems));
      })
      .catch((error) => {
        console.error("Failed to load gallery images for the home page:", error);
      });
    return () => { active = false; };
  }, []);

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
  const programCards = trades.map((trade) => {
    const department = departments.find((item) => `${item.code || ""} ${item.name || ""}`.toLowerCase().includes(trade.code.toLowerCase()));
    return {
      ...trade,
      image: mediaUrl(department?.image_path) || trade.image,
      description: department?.description || trade.description,
    };
  });
  const aboutText = about?.content?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
    || "Lycée St Alexandre Sauli de Muhura is a Catholic secondary school run by the Barnabite Fathers, committed to providing holistic education, moral values, and practical skills to help students build a better future.";
  const activeSlide = slides[slide] || slides[0];

  return (
    <main className="home-page">
      <Seo title="Home" description="Quality education, moral formation, and practical training for future leaders at Lycée Saint Alexandre Sauli de Muhura." path="/" />

      <section className="home-hero" aria-label="Welcome">
        {activeSlide && <img key={activeSlide.src} className="home-hero-photo" src={activeSlide.src} alt={activeSlide.alt} fetchPriority={slide === 0 ? "high" : "auto"} decoding="async" />}
        <div className="home-hero-overlay" />
        <button className="home-hero-arrow home-hero-prev" type="button" aria-label="Previous slide" onClick={() => setSlide((current) => (current - 1 + slides.length) % slides.length)}><i className="bi bi-chevron-left" /></button>
        <button className="home-hero-arrow home-hero-next" type="button" aria-label="Next slide" onClick={() => setSlide((current) => (current + 1) % slides.length)}><i className="bi bi-chevron-right" /></button>
        <div className="home-wrap home-hero-copy">
          <HeroTypingText text="Discipline · Excellence · Service" className="home-kicker" />
          <h1><HeroTypingText text={"Welcome to\nLycée St Alexandre Sauli\nde Muhura"} as="span" className="home-hero-title-text" loop typingSpeed={52} deletingSpeed={28} pauseDuration={1900} /></h1>
          <p className="home-hero-description"><HeroTypingText text="Quality education, moral formation, and practical training for future leaders." as="span" className="home-hero-description-text" loop typingSpeed={30} deletingSpeed={18} pauseDuration={1900} /></p>
          <div className="home-hero-actions"><Link className="home-btn" to="/about">Explore Our School <i className="bi bi-arrow-right" /></Link><Link className="home-btn home-btn-outline" to="/academic">Learn More</Link></div>
        </div>
        {latestAnnouncement && (
          <Link className="home-hero-announcement" to="/announcements" aria-label={`Latest announcement: ${latestAnnouncement.title}. Read announcement.`}>
            {announcementImage && <img src={mediaUrl(latestAnnouncement.image_path)} alt="" loading="lazy" decoding="async" />}
            <span className="home-hero-announcement-content">
              <span className="home-hero-announcement-meta"><i className="bi bi-megaphone-fill" /> Latest announcement <time dateTime={announcementDate || undefined}>{getDate(announcementDate)}</time></span>
              <strong>{latestAnnouncement.title}</strong>
              {announcementText && <span className="home-hero-announcement-text">{announcementText}</span>}
              <span className="home-hero-announcement-link">Read announcement <i className="bi bi-arrow-right" /></span>
            </span>
          </Link>
        )}
      </section>

      <section className="home-gallery-strip" aria-label="School gallery">
        {showcasePhotos.map((photo, index) => (
          <Link className="home-gallery-strip-card" to="/gallery" key={photo.id || photo.media_path}>
            <img
              src={photo.isBundled ? photo.media_path : mediaUrl(photo.media_path)}
              alt={photo.alt_text || photo.description || photo.caption || photo.title || `School gallery photo ${index + 1}`}
              loading="lazy"
              decoding="async"
            />
          </Link>
        ))}
      </section>

      <section className="home-wrap home-shortcuts" aria-label="Quick links">
        {quickLinks.map(([icon, title, description, href, action]) => <Link className="home-shortcut-card" to={href} key={title}><span><i className={`bi ${icon}`} /></span><h2>{title}</h2><p>{description}</p><b>{action} <i className="bi bi-arrow-right" /></b></Link>)}
      </section>

      <section className="home-wrap home-intro">
        <div className="home-intro-copy"><span className="home-rule" /><h2>Who We Are</h2><p>{aboutText}</p><Link className="home-btn" to="/about">About Our School <i className="bi bi-arrow-right" /></Link></div>
        <figure className="home-founder"><img src="/assets/img/saul2.jpg" alt="Painting of St. Alessandro Sauli" loading="lazy" decoding="async" /><figcaption><strong>St. Alessandro Sauli</strong><small>Barnabite</small><Link className="home-btn" to="/about#saint-alexandre-sauli">Learn about Saint Alexandre Sauli <i className="bi bi-arrow-right" /></Link></figcaption></figure>
      </section>

      <section className="home-values"><div className="home-wrap home-value-grid">{values.map(([icon, title, description]) => <article className="home-value-card" key={title}><span className="home-value-icon"><i className={`bi ${icon}`} /></span><h3>{title}</h3><p>{description}</p><Link to="/about" aria-label={`Learn about ${title}`}><i className="bi bi-arrow-right" /></Link></article>)}</div></section>

      <section className="home-wrap home-programs">
        <div className="home-heading"><span>Our Dedicated Team <i /></span><h2>Programs</h2><strong>Our Technical Courses</strong></div>
        <div className="home-program-grid">{programCards.map((program) => <article className="home-program-card" key={program.code}><Link to={program.href} className="home-program-photo"><img src={program.image} alt={program.name} loading="lazy" decoding="async" /><span>{program.code}</span></Link><div className="home-program-copy"><h3>{program.name}</h3><p>{program.description}</p><Link to={program.href}>Read More <i className="bi bi-arrow-right" /></Link></div></article>)}</div>
      </section>

      <section className="home-wrap home-community">
        <div className="home-events"><div className="home-events-head"><div className="home-small-heading"><span>Recent Events</span><h2>Latest Events</h2></div><Link className="home-btn home-btn-small" to="/events">View All Events <i className="bi bi-arrow-right" /></Link></div><div className="home-event-list">{events.map((event) => <article className="home-event" key={event.id}><div className="home-event-media"><HomeEventMedia event={event} /></div><time>{getDate(event.date || event.created_at)}</time><div><h3>{event.title}</h3><p>{event.description}</p></div></article>)}{events.length === 0 && <div className="home-empty-state">School events and activities will appear here.</div>}</div></div>
      </section>

      <section className="home-join"><div className="home-join-overlay" /><div className="home-wrap home-join-content"><span className="home-join-icon"><i className="bi bi-mortarboard" /></span><div><h2>Ready to Join Our School?</h2><p>Take the first step towards a brighter future. Apply now or contact us to learn more.</p></div><div className="home-join-actions"><Link className="home-btn home-btn-white" to="/contact">Apply for Admission <i className="bi bi-arrow-right" /></Link><Link className="home-btn home-btn-outline" to="/contact">Contact Us</Link></div></div></section>
    </main>
  );
}
