import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../api/client";
import { eventsAPI, announcementsAPI, contentAPI, departmentsAPI, galleryAPI, staffAPI } from "../api/services";
import { getVideoEmbedUrl } from "../utils/helpers";
import { useGalleryImages } from "../hooks/useGalleryHeroImage";
import Seo from "../components/Seo";
import HeroTypingText from "../components/HeroTypingText";
import { mergeGalleryItems } from "../utils/galleryImages";
import "./HomePage.css";
import "./HomePage.design.css";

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

const staffPhotos = [
  { name: "bonette", path: "/assets/img/staff/1778158871261_Bonette.jpg" },
  { name: "karenzi", path: "/assets/img/staff/1778341059780_Karenzi.jpg" },
  { name: "claude", path: "/assets/img/staff/1778341527566_Claude.jpg" },
  { name: "fidele", path: "/assets/img/staff/1778341677631_Fidele.jpg" },
  { name: "clever", path: "/assets/img/staff/1778341924128_Clever.jpg" },
  { name: "antoin", path: "/assets/img/staff/1778341995367_Antoin.jpg" },
  { name: "emile", path: "/assets/img/staff/1778342075294_Emile.jpg" },
  { name: "anastase", path: "/assets/img/staff/1778342107124_Anastase.jpg" },
  { name: "new", path: "/assets/img/staff/1778342290123_New.jpg" },
  { name: "venutsie", path: "/assets/img/staff/1778342377875_Venutsie.jpg" },
  { name: "louise", path: "/assets/img/staff/1778342442371_Louise.jpg" },
  { name: "kwizera", path: "/assets/img/staff/1778342603322_kwizera.jpg" },
  { name: "niyonzima", path: "/assets/img/staff/1778342944235_Niyonzima.jpg" },
  { name: "eraste", path: "/assets/img/staff/1778342985512_Eraste.jpg" },
  { name: "cecile", path: "/assets/img/staff/1778343316617_Cecile.jpg" },
  { name: "musafiri", path: "/assets/img/staff/1778343351858_Musafiri.jpg" },
  { name: "muvara", path: "/assets/img/staff/1778343405794_Muvara.jpg" },
  { name: "pascal", path: "/assets/img/staff/1778343971938_Pascal.jpg" },
  { name: "xavier", path: "/assets/img/staff/1778344881895_xavier.jpg" },
  { name: "musigi", path: "/assets/img/staff/1778344935900_Musigi.jpg" },
];

const schoolStaffEmail = "lyceesaintalexandresauli@gmail.com";
const localStaffProfiles = staffPhotos
  .map(({ name, path }) => ({
    id: `local-${name}`,
    name: `${name.charAt(0).toUpperCase()}${name.slice(1)}`,
    position: "Teacher",
    email: schoolStaffEmail,
    image_path: path,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const normalizeStaffPhotoName = (value) =>
  String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/);

const getStaffPhoto = (member) => {
  const nameParts = normalizeStaffPhotoName(member.name);
  const matchingPhoto = staffPhotos.find(({ name }) => nameParts.includes(name));
  return matchingPhoto?.path || (member.image_path ? mediaUrl(member.image_path) : "");
};

const getDate = (value) => value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).toUpperCase() : "SCHOOL";
const getHomepageVideoEmbedUrl = ({ id, start }) => getVideoEmbedUrl(
  `https://youtu.be/${id}?t=${start}s`,
  { autoplay: true, origin: window.location.origin }
);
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
const getResponseItems = (data) => Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : null;
const getLocalEvents = () => {
  try {
    const storedEvents = JSON.parse(window.localStorage.getItem("school_frontend_events_v1") || "[]");
    if (!Array.isArray(storedEvents)) throw new Error("Stored homepage events are not a list.");
    return storedEvents;
  } catch (error) {
    console.error("Failed to read locally stored homepage events:", error);
    return [];
  }
};
const sortEventsByDate = (items) =>
  [...items].sort((a, b) => new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0));

function HomeEventMedia({ event }) {
  const video = getEventVideo(event);
  const audio = getEventAudio(event);
  if (video) {
    const embedUrl = getVideoEmbedUrl(video, { origin: window.location.origin });
    if (embedUrl) {
      return (
        <iframe
          className="home-event-video"
          src={embedUrl}
          title={`${event.title || "School event"} video`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="origin"
        />
      );
    }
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

function HomeGalleryPhoto({ photos, offset }) {
  const [activeIndex, setActiveIndex] = useState(offset % photos.length);

  useEffect(() => {
    if (photos.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % photos.length);
    }, 4500);
    return () => window.clearInterval(intervalId);
  }, [photos.length]);

  const photo = photos[activeIndex % photos.length];
  const photoPath = photo.media_path || photo.image_path || photo.image_url;

  return (
    <Link to="/gallery" className="sauli-home-gallery__photo" aria-label={`View ${photo.title || "school gallery"} photo`}>
      <img
        key={photo.id || photoPath}
        src={mediaUrl(photoPath)}
        alt={photo.alt_text || photo.title || "School gallery"}
        loading="lazy"
        decoding="async"
      />
    </Link>
  );
}

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState(false);
  const [latestAnnouncement, setLatestAnnouncement] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffError, setStaffError] = useState(false);
  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [galleryError, setGalleryError] = useState(false);
  const [content, setContent] = useState({});
  const heroImages = useGalleryImages();
  const [slide, setSlide] = useState(0);
  const [joinSlide, setJoinSlide] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const homepageStaff = staff.length
    ? staff
    : staffLoading || staffError
      ? []
      : localStaffProfiles;

  useEffect(() => {
    if (heroImages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % heroImages.length), 6000);
    return () => window.clearInterval(timer);
  }, [heroImages.length]);

  useEffect(() => {
    if (heroImages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setJoinSlide((current) => (current + 1) % heroImages.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [heroImages.length]);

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
    const loadList = async (request, label, setItems, setError, setLoading) => {
      try {
        const { data } = await request();
        const items = getResponseItems(data);
        if (!items) throw new Error(`The ${label} service returned an invalid response.`);
        if (active) {
          setItems(items);
          if (setError) setError(false);
        }
      } catch (error) {
        console.error(`Failed to load homepage ${label}:`, error);
        if (active) {
          setItems([]);
          if (setError) setError(true);
        }
      } finally {
        if (active && setLoading) setLoading(false);
      }
    };
    const loadEvents = async () => {
      try {
        const { data } = await eventsAPI.getAll();
        const backendEvents = getResponseItems(data);
        if (!backendEvents) throw new Error("The events service returned an invalid response.");
        const localEvents = getLocalEvents();
        const mergedEvents = [...localEvents, ...backendEvents.filter((event) => !localEvents.some((local) => String(local.id) === String(event.id)))];
        if (active) {
          setEvents(sortEventsByDate(mergedEvents).slice(0, 3));
          setEventsError(false);
        }
      } catch (error) {
        console.error("Failed to load homepage events:", error);
        if (active) {
          setEventsError(true);
          setEvents(sortEventsByDate(getLocalEvents()).slice(0, 3));
        }
      } finally {
        if (active) setEventsLoading(false);
      }
    };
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

    loadEvents();
    loadList(departmentsAPI.getAll, "departments", setDepartments);
    loadList(staffAPI.getAll, "staff", setStaff, setStaffError, setStaffLoading);
    galleryAPI.getAll()
      .then(({ data }) => {
        const items = getResponseItems(data);
        if (!items) throw new Error("The gallery service returned an invalid response.");
        if (active) {
          setGalleryItems(mergeGalleryItems(items));
          setGalleryError(false);
        }
      })
      .catch((error) => {
        console.error("Failed to load homepage gallery:", error);
        if (active) {
          setGalleryItems(mergeGalleryItems([]));
          setGalleryError(true);
        }
      })
      .finally(() => {
        if (active) setGalleryLoading(false);
      });
    contentAPI.getGrouped()
      .then(({ data }) => {
        if (!data || typeof data !== "object" || Array.isArray(data)) {
          throw new Error("The homepage content service returned an invalid response.");
        }
        if (active) setContent(data);
      })
      .catch((error) => console.error("Failed to load homepage content:", error));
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
  const homepageGalleryPhotos = galleryItems
    .filter((item) => String(item?.media_type || "").toLowerCase() === "image" && (item.media_path || item.image_path || item.image_url));
  const homepagePhotos = homepageGalleryPhotos.slice(0, 4);
  const topStudents = [
    { label: "Top-performing Female Student", placeholder: "Photo of the top-performing female student will be announced" },
    { label: "Top-performing Male Student", placeholder: "Photo of the top-performing male student will be announced" },
  ];
  const heroImage = heroImages[slide % heroImages.length] || heroImages[0];
  const joinImage = heroImages[joinSlide % heroImages.length] || heroImages[0];
  const aboutText = about?.content?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
    || "Lycée St Alexandre Sauli de Muhura is a Catholic secondary school run by the Barnabite Fathers, committed to providing holistic education, moral values, and practical skills to help students build a better future.";

  return (
    <main className="home-page sauli-home">
      <Seo title="Home" description="Quality education, moral formation, and practical training for future leaders at Lycée Saint Alexandre Sauli de Muhura." path="/" />

      <section className="sauli-hero" aria-label="Welcome to Lycée Saint Alexandre Sauli de Muhura">
        <img
          key={heroImage}
          className="sauli-hero__image"
          src={heroImage}
          alt="Lycée Saint Alexandre Sauli school community"
          fetchPriority={slide === 0 ? "high" : "auto"}
          decoding="async"
        />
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
        <button className="sauli-slide-arrow sauli-slide-arrow--previous" type="button" aria-label="Previous slide" onClick={() => setSlide((current) => (current + heroImages.length - 1) % heroImages.length)}>
          <span aria-hidden="true" />
        </button>
        <button className="sauli-slide-arrow sauli-slide-arrow--next" type="button" aria-label="Next slide" onClick={() => setSlide((current) => (current + 1) % heroImages.length)}>
          <span aria-hidden="true" />
        </button>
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

        <section className="sauli-top-students-card" aria-labelledby="sauli-top-students-heading">
          <div className="sauli-section-heading">
            <span className="sauli-heading-mark" />
            <div><span className="sauli-label">Academic excellence</span><h2 id="sauli-top-students-heading">Top-performing Students</h2></div>
          </div>
          <div className="sauli-top-students-grid">
            {topStudents.map((student) => (
              <article className="sauli-top-student" key={student.label}>
                <div className="sauli-top-student__placeholder" role="img" aria-label={student.placeholder}>
                  <i className="bi bi-person-fill" aria-hidden="true" />
                  <span>{student.placeholder}</span>
                </div>
                <div>
                  <span><i className="bi bi-award-fill" aria-hidden="true" /> {student.label}</span>
                  <strong>Academic excellence</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className="sauli-container sauli-academic-programs" aria-labelledby="sauli-programs-heading">
        <div className="sauli-home-section-heading">
          <div><span className="sauli-label">Learn and grow</span><h2 id="sauli-programs-heading">Our Academic Programs</h2></div>
          <Link className="sauli-button sauli-button--outline" to="/academic">View Programs <i className="bi bi-arrow-right" /></Link>
        </div>
        <div className="sauli-program-grid">
          {programCards.map((program) => (
            <Link className="sauli-program" to={program.href} key={program.code}>
              <span className="sauli-program__image" style={{ backgroundImage: `url("${program.image}")` }} aria-hidden="true" />
              <span className="sauli-program__content">
                <span className="sauli-program__meta">Academic Program · {program.code}</span>
                <strong>{program.name}</strong>
                <span className="sauli-program__description">{program.description}</span>
                <span className="sauli-program__link">Explore program <i className="bi bi-arrow-right" aria-hidden="true" /></span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="sauli-home-data-section sauli-container" aria-labelledby="sauli-gallery-heading">
        <div className="sauli-home-section-heading">
          <div><span className="sauli-label">From our community</span><h2 id="sauli-gallery-heading">School Gallery</h2></div>
          <Link className="sauli-button sauli-button--outline" to="/gallery">View All Photos <i className="bi bi-arrow-right" /></Link>
        </div>
        {homepagePhotos.length > 0 && (
          <div className="sauli-home-gallery__grid">
            {homepagePhotos.map((photo, index) => (
              <HomeGalleryPhoto
                key={photo.id || photo.media_path || photo.image_path || photo.image_url}
                photos={homepageGalleryPhotos}
                offset={index}
              />
            ))}
          </div>
        )}
        {galleryLoading && <p className="sauli-home-data-message" role="status">Loading school photos…</p>}
        {!galleryLoading && !galleryError && homepagePhotos.length === 0 && <p className="sauli-home-data-message">School photos will appear here when the gallery is updated.</p>}
      </section>

      <section className="sauli-home-data-section sauli-container" aria-labelledby="sauli-staff-heading">
        <div className="sauli-home-section-heading">
          <div><span className="sauli-label">Our school community</span><h2 id="sauli-staff-heading">Meet Our Staff</h2></div>
          <Link className="sauli-button sauli-button--outline" to="/trainers">Meet All Staff <i className="bi bi-arrow-right" /></Link>
        </div>
        {homepageStaff.length > 0 && (
          <div className="sauli-home-staff__grid">
            {homepageStaff.map((member) => (
              <article className="sauli-home-staff__card" key={member.id || member.name}>
                <div className="sauli-home-staff__photo">
                  {getStaffPhoto(member)
                    ? <img src={getStaffPhoto(member)} alt={member.name ? `Portrait of ${member.name}` : "School staff member"} loading="lazy" decoding="async" />
                    : <span className="sauli-home-staff__placeholder"><i className="bi bi-person-fill" aria-hidden="true" /></span>}
                </div>
                <div className="sauli-home-staff__copy">
                  <h3>{member.name || "Staff member"}</h3>
                  <p className="sauli-home-staff__role">{member.position || member.title || "School staff"}</p>
                  {member.bio && <p className="sauli-home-staff__bio">{member.bio}</p>}
                  <a className="sauli-home-staff__email" href={`mailto:${member.email || schoolStaffEmail}`}>
                    <i className="bi bi-envelope" aria-hidden="true" />
                    <span>{member.email || schoolStaffEmail}</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
        {staffLoading && <p className="sauli-home-data-message" role="status">Loading staff…</p>}
        {!staffLoading && staffError && <p className="sauli-home-data-message" role="status">Staff information is temporarily unavailable.</p>}
        {!staffLoading && !staffError && homepageStaff.length === 0 && <p className="sauli-home-data-message">Staff profiles will appear here when available.</p>}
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
            {eventsError && <p className="sauli-home-data-message" role="status">Recent events are temporarily unavailable.</p>}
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
              {newsItems.length === 0 && (
                <p className="sauli-news__empty">
                  {eventsLoading ? "Loading school news and events…" : eventsError ? "School news and events are temporarily unavailable." : "School news and events will appear here."}
                </p>
              )}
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
              {eventsLoading && upcomingEvents.length === 0 && <p className="sauli-news__empty">Loading upcoming events…</p>}
              {!eventsLoading && eventsError && <p className="sauli-news__empty">Upcoming events are temporarily unavailable.</p>}
              {!eventsLoading && !eventsError && upcomingEvents.length === 0 && <p className="sauli-news__empty">No upcoming events are scheduled yet.</p>}
            </div>
          </section>
        </div>
      </section>

      <section className="sauli-home-christmas sauli-container" aria-label="Christmas greetings">
        <img src="/assets/img/photos/christmas-greeting.jpg" alt="Merry Christmas" loading="lazy" decoding="async" />
        <div>
          <span className="sauli-label">Seasonal greetings</span>
          <h2>Merry Christmas from our school community</h2>
          <p>Wishing our students, families, and friends peace and joy this season.</p>
        </div>
      </section>

      <section className="sauli-join">
        <img
          key={joinImage}
          className="sauli-join__image"
          src={joinImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
        />
        <div className="sauli-join__shade" aria-hidden="true" />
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
              src={getHomepageVideoEmbedUrl(videos[activeVideo])}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="origin"
            />
          </section>
        </div>
      )}
    </main>
  );
}
