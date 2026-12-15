import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { api } from "../api/client";
import NavTree from "./NavTree";
import "./InteriorPages.css";

const departmentPrograms = [
  { id: "trade-fad", label: "Fashion Design (FAD)", href: "/fad", children: [] },
  { id: "trade-acc", label: "Accounting", href: "/acc", children: [] },
  {
    id: "trade-ict",
    label: "ICT",
    href: null,
    children: [
      { id: "trade-sod", label: "Software Development (SOD)", href: "/sod", children: [] },
      { id: "trade-csa", label: "Computer Systems & Architecture (CSA)", href: "/csa", children: [] },
      { id: "trade-nit", label: "Networking & Internet Technology (NIT)", href: "/nit", children: [] },
    ],
  },
];

const newsMenu = {
  id: "news-menu",
  label: "News",
  href: "/news",
  children: [
    { id: "news-events", label: "Events", href: "/events", children: [] },
    {
      id: "news-school-life",
      label: "School Life",
      href: null,
      children: [
        { id: "news-entertainment", label: "Entertainment", href: "/news#entertainment", children: [] },
        { id: "news-gallery", label: "Gallery", href: "/gallery", children: [] },
      ],
    },
    {
      id: "news-innovations",
      label: "Innovations",
      href: null,
      children: [
        {
          id: "news-ict",
          label: "ICT",
          href: null,
          children: [
            { id: "news-sod", label: "Software Development (SOD)", href: "/sod", children: [] },
            { id: "news-csa", label: "Computer Systems & Architecture (CSA)", href: "/csa", children: [] },
            { id: "news-nit", label: "Networking & Internet Technology (NIT)", href: "/nit", children: [] },
          ],
        },
        { id: "news-fad", label: "FAD", href: "/fad", children: [] },
        { id: "news-acc", label: "ACC", href: "/acc", children: [] },
      ],
    },
  ],
};

const departmentMenu = { id: "departments-menu", label: "Departments", href: null, children: departmentPrograms };
const aipLiaisonMenu = {
  id: "aip-liaison",
  label: "AIP Liaison",
  href: "/aip-liaison-book/",
  children: [],
};
const tradePaths = new Set(["/fad", "/acc", "/sod", "/csa", "/nit"]);

const fallbackNavigation = [
  { id: 1, label: "Home", href: "/", children: [] },
  { id: 2, label: "About", href: "/about", children: [] },
  {
    id:     3,
    label: "Academic",
    href: "/academic",
    children: [],
  },
  { id: 4, label: "Staff", href: "/trainers", children: [] },
  newsMenu,
  { id: 6, label: "Announcements", href: "/anouncement", children: [] },
  aipLiaisonMenu,
  departmentMenu,
  { id: 14, label: "Contact", href: "/contact", children: [] },
];

const isTimetablesNavigationItem = (item) => {
  const normalizedLabel = String(item?.label || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const normalizedHref = String(item?.href || "")
    .trim()
    .toLowerCase()
    .split(/[?#]/, 1)[0]
    .replace(/\/+$/, "");

  return normalizedLabel === "timetable" ||
    normalizedLabel === "timetables" ||
    normalizedHref === "/timetables";
};

const removeTimetablesNavigation = (items) =>
  (Array.isArray(items) ? items : [])
    .filter((item) => !isTimetablesNavigationItem(item))
    .map((item) =>
      Array.isArray(item?.children)
        ? { ...item, children: removeTimetablesNavigation(item.children) }
        : item
    );

const withTradeLinks = (items) => {
  let cleanNavigation = removeTimetablesNavigation(items).filter((item) =>
    !tradePaths.has(item?.href) &&
    !["departments", "trades", "documents", "meeting", "meetings"].includes(String(item?.label || "").trim().toLowerCase()) &&
    !["/documents", "/downloads", "/meeting", "/meetings"].includes(String(item?.href || "").trim().toLowerCase())
  );
  const newsIndex = cleanNavigation.findIndex((item) =>
    ["event", "events", "news"].includes(String(item?.label || "").trim().toLowerCase())
  );
  if (newsIndex >= 0) {
    cleanNavigation = cleanNavigation.filter((item, index) =>
      index === newsIndex || !["event", "events", "news"].includes(String(item?.label || "").trim().toLowerCase())
    );
    cleanNavigation[newsIndex] = newsMenu;
  } else {
    const announcementsIndex = cleanNavigation.findIndex(
      (item) => String(item?.label || "").trim().toLowerCase() === "announcements"
    );
    cleanNavigation.splice(announcementsIndex < 0 ? cleanNavigation.length : announcementsIndex, 0, newsMenu);
  }
  const contactIndex = cleanNavigation.findIndex((item) => item?.label?.trim().toLowerCase() === "contact");
  cleanNavigation.splice(contactIndex < 0 ? cleanNavigation.length : contactIndex, 0, departmentMenu);
  const liaisonIndex = cleanNavigation.findIndex((item) =>
    String(item?.label || "").trim().toLowerCase() === "aip liaison" ||
    String(item?.href || "").includes("tvet-liaison-client")
  );
  if (liaisonIndex >= 0) {
    cleanNavigation[liaisonIndex] = aipLiaisonMenu;
  } else {
    cleanNavigation.splice(contactIndex < 0 ? cleanNavigation.length : contactIndex, 0, aipLiaisonMenu);
  }
  const updatedLiaisonIndex = cleanNavigation.findIndex((item) => item?.label === aipLiaisonMenu.label);
  const updatedDepartmentIndex = cleanNavigation.findIndex((item) => item?.label === departmentMenu.label);
  if (updatedLiaisonIndex > updatedDepartmentIndex && updatedDepartmentIndex >= 0) {
    cleanNavigation.splice(updatedDepartmentIndex, 0, cleanNavigation.splice(updatedLiaisonIndex, 1)[0]);
  }
  return cleanNavigation;
};

const BOOTSTRAP_CACHE_TTL_MS = 5 * 60 * 1000;

const pathToPage = (pathname) => {
  if (!pathname || pathname === "/") return "index";
  const slug = pathname.replace(/^\//, "").replace(/\.html$/i, "").toLowerCase();
  if (slug === "login") return "index";
  if (slug === "announcements") return "anouncement";
  return slug;
};

const getBootstrapCacheKey = (page) => `site-bootstrap:${page}`;

const readCachedBootstrap = (page) => {
  try {
    const raw = sessionStorage.getItem(getBootstrapCacheKey(page));
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed?.savedAt || Date.now() - parsed.savedAt > BOOTSTRAP_CACHE_TTL_MS) {
      sessionStorage.removeItem(getBootstrapCacheKey(page));
      return null;
    }

    return parsed.data || null;
  } catch {
    return null;
  }
};

const writeCachedBootstrap = (page, data) => {
  try {
    sessionStorage.setItem(
      getBootstrapCacheKey(page),
      JSON.stringify({
        savedAt: Date.now(),
        data,
      })
    );
  } catch {
    // Session storage can be unavailable; the API response is still usable.
  }
};

export default function Layout() {
  const [boot, setBoot] = useState({
    settings: {},
    navigation: fallbackNavigation,
    content: [],
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isResultsPage = pathname.replace(/\/+$/, "") === "/results";

  useEffect(() => {
    const load = async () => {
      const page = pathToPage(pathname);
      const cached = readCachedBootstrap(page);

      if (cached) {
        setBoot({
          settings: cached.settings || {},
          navigation:
            Array.isArray(cached.navigation) && cached.navigation.length > 0
              ? withTradeLinks(cached.navigation)
              : fallbackNavigation,
          content: cached.content || [],
        });
        return;
      }

      try {
        const { data } = await api.get(`/site/bootstrap?page=${page}`);
        writeCachedBootstrap(page, data);
        setBoot({
          settings: data?.settings || {},
          navigation:
            Array.isArray(data?.navigation) && data.navigation.length > 0
              ? withTradeLinks(data.navigation)
              : fallbackNavigation,
          content: data?.content || [],
        });
      } catch {
        setBoot((prev) => ({
          settings: prev.settings || {},
          navigation:
            Array.isArray(prev.navigation) && prev.navigation.length > 0
              ? prev.navigation
              : fallbackNavigation,
          content: prev.content || [],
        }));
      }
    };

    load();
  }, [pathname]);

  useEffect(() => {
    window.requestAnimationFrame(() => {
      setMenuOpen(false);
      if (window.AOS) {
        window.AOS.refresh();
      }
    });
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add("mobile-nav-active");
    } else {
      document.body.classList.remove("mobile-nav-active");
    }
    return () => document.body.classList.remove("mobile-nav-active");
  }, [menuOpen]);

  useEffect(() => {
    if (window.AOS) {
      window.AOS.init({
        duration: 600,
        easing: "ease-in-out",
        once: true,
        mirror: false,
      });
    }
  }, []);

  return (
    <div className={`app-shell index-page${pathname === "/" ? " homepage-shell" : ""}${isResultsPage ? " portal-standalone" : ""}`}>
      {!isResultsPage && <header
        id="header"
        className="header fixed-top"
        style={{
          background: "rgba(178, 77, 18, 0.8)",
          backdropFilter: "blur(12px) saturate(150%)",
          WebkitBackdropFilter: "blur(12px) saturate(150%)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.28)",
          boxShadow: "0 6px 26px rgba(15, 23, 42, 0.18)",
          padding: "10px 0",
          position: "fixed",
          top: "0",
          left: "0",
          right: "0",
          width: "100%",
          zIndex: "9999",
        }}
      >
        <div className="container-fluid px-3 px-sm-4 d-flex align-items-center justify-content-between">
          <Link to="/" className="logo d-flex align-items-center gap-2 text-decoration-none flex-shrink-0">
            <span className="school-logo-stack">
              <img className="school-logo-cap" src="/assets/img/school-santa-cap.png" alt="" aria-hidden="true" />
              <img
                className="school-logo-crest"
                src="/assets/img/logo1.jpg"
                alt="School Logo"
                style={{
                  width: "clamp(44px, 4vw, 58px)",
                  height: "clamp(44px, 4vw, 58px)",
                  objectFit: "contain",
                  backgroundColor: "rgba(255,255,255,0.9)",
                  padding: "2px",
                  borderRadius: "12px",
                  border: "1px solid rgba(255,255,255,0.45)",
                  boxShadow: "0 8px 18px rgba(0,0,0,0.12)",
                }}
              />
            </span>
            <div className="d-block" style={{ minWidth: 0 }}>
              <h1
                className="mb-0 text-white fw-bold"
                style={{ fontSize: "clamp(0.72rem, 1vw, 0.95rem)", lineHeight: "1.08", letterSpacing: "0.2px" }}
              >
                LYCEE S<sup>T</sup> ALEXANDRE
              </h1>
              <p
                className="mb-0 text-white fw-bold"
                style={{ fontSize: "clamp(0.68rem, 0.9vw, 0.88rem)", lineHeight: "1.08", letterSpacing: "0.2px" }}
              >
                SAULI DE MUHURA
              </p>
              <p
                className="mb-0 text-white fw-bold"
                style={{ fontSize: "clamp(0.68rem, 0.9vw, 0.88rem)", lineHeight: "1.08", letterSpacing: "0.2px" }}
              >
                PERES BARNABITES
              </p>
            </div>
          </Link>

          <nav id="navmenu" className={`navmenu d-flex align-items-center ${menuOpen ? "nav-open" : ""}`}>
            <NavTree items={boot.navigation} onNavigate={() => setMenuOpen(false)} includeMobileClose />
            <Link
              className="header-results-link ms-3 d-none d-xl-inline-block px-3 py-2 fw-bold text-decoration-none flex-shrink-0"
              to="/results"
            >
              Portal
            </Link>
            <i
              className={`mobile-nav-toggle d-xl-none bi ms-3 ${menuOpen ? "bi-x" : "bi-list"}`}
              style={{ fontSize: "1.5rem", cursor: "pointer", color: "#f7efe8", flexShrink: "0" }}
              onClick={() => setMenuOpen((value) => !value)}
            ></i>
          </nav>
        </div>
      </header>}

      {!isResultsPage && <div className="header-spacer" />}

      <Outlet />

      {!isResultsPage && <footer id="footer" className="footer" style={{
        background: pathname === "/" ? "#ffffff" : "var(--brand-accent-glass)",
        backdropFilter: pathname === "/" ? "none" : "blur(var(--glass-blur)) saturate(var(--glass-saturate))",
        WebkitBackdropFilter: pathname === "/" ? "none" : "blur(var(--glass-blur)) saturate(var(--glass-saturate))",
        borderTop: pathname === "/" ? "1px solid #e5e7eb" : "1px solid rgba(255, 255, 255, 0.24)",
        boxShadow: pathname === "/" ? "0 -3px 14px rgba(15, 23, 42, 0.06)" : "0 -6px 26px rgba(15, 23, 42, 0.16)",
      }}>
        <div className="footer-content">
          <div className="footer-section footer-school-brand">
            <img src="/assets/img/logo1.jpg" alt="Lycée Saint Alexandre Sauli crest" loading="lazy" decoding="async" />
            <div><strong>LYCÉE SAINT ALEXANDRE SAULI<br />DE MUHURA<br />PÈRES BARNABITES</strong><p>Quality education, moral formation, and practical training for future leaders.</p></div>
          </div>

          <div className="footer-section">
            <h4 style={{ fontFamily: "var(--font-display)", color: pathname === "/" ? "#22304a" : "#fff" }}>Quick Links</h4>
            <div className="footer-quick-links">
              <Link to="/">Home</Link><Link to="/about">About Us</Link><Link to="/academic">Academics</Link><Link to="/trainers">Teachers & Staff</Link><Link to="/events">News & Events</Link><Link to="/results">Portal</Link><a href="/aip-liaison-book/" target="_blank" rel="noopener noreferrer">AIP Liaison</a><Link to="/contact">Contact</Link>
            </div>
          </div>

          <div className="footer-section">
            <h4 style={{ fontFamily: "var(--font-display)", color: pathname === "/" ? "#22304a" : "#fff" }}>Contact Information</h4>
            <p style={{ color: pathname === "/" ? "#475569" : "rgba(255,255,255,0.92)" }}><i className="bi bi-geo-alt-fill" /> Muhura, Rwanda</p>
            {boot.settings.primary_phone && <p style={{ color: pathname === "/" ? "#475569" : "rgba(255,255,255,0.92)" }}><i className="bi bi-telephone-fill" /> {boot.settings.primary_phone}</p>}
            <p style={{ color: pathname === "/" ? "#475569" : "rgba(255,255,255,0.92)" }}><i className="bi bi-envelope-fill" /> {boot.settings.primary_email || "lycemuhur@gmail.com"}</p>
          </div>

          <div className="footer-section">
            <h4 style={{ fontFamily: "var(--font-display)", color: pathname === "/" ? "#22304a" : "#fff" }}>Follow Us</h4>
            <div className="social-icons">
              <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook" style={{ background: "rgba(255,255,255,0.9)", color: "#1f2937", borderColor: "rgba(255,255,255,0.6)" }}><i className="bi bi-facebook"></i></a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X / Twitter" title="X / Twitter" style={{ background: "rgba(255,255,255,0.9)", color: "#1f2937", borderColor: "rgba(255,255,255,0.6)" }}><i className="bi bi-twitter"></i></a>
              <a href="https://www.instagram.com/lyceesaintalexandresauli/" target="_blank" rel="noopener noreferrer" aria-label="Lycée De Muhura on Instagram" title="Lycée De Muhura on Instagram" style={{ background: "rgba(255,255,255,0.9)", color: "#1f2937", borderColor: "rgba(255,255,255,0.6)" }}><i className="bi bi-instagram"></i></a>
              <a href="mailto:lyceesaintalexandresauli@gmail.com" rel="noopener noreferrer" aria-label="Email Lycée Saint Alexandre Sauli" title="Email Lycée Saint Alexandre Sauli" style={{ background: "rgba(255,255,255,0.9)", color: "#1f2937", borderColor: "rgba(255,255,255,0.6)" }}><i className="bi bi-linkedin"></i></a>
              <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube" style={{ background: "rgba(255,255,255,0.9)", color: "#1f2937", borderColor: "rgba(255,255,255,0.6)" }}><i className="bi bi-youtube"></i></a>
            </div>
          </div>
        </div>
        <div className="footer-bottom" style={{ color: pathname === "/" ? "#64748b" : "rgba(255,255,255,0.85)", borderTop: pathname === "/" ? "1px solid #e5e7eb" : "1px solid rgba(255, 255, 255, 0.22)" }}>
          &copy; {new Date().getFullYear()} <strong style={{ color: pathname === "/" ? "#22304a" : "#fff" }}>LYCEE SAINT ALEXANDRE SAULI DE MUHURA</strong> All Rights Reserved
        </div>
      </footer>}

      {!isResultsPage && <a href="/" id="scroll-top" className="scroll-top d-flex align-items-center justify-content-center" style={{
        background: "var(--brand-accent-glass)",
        backdropFilter: "blur(var(--glass-blur)) saturate(var(--glass-saturate))",
        WebkitBackdropFilter: "blur(var(--glass-blur)) saturate(var(--glass-saturate))",
        border: "1px solid rgba(255, 255, 255, 0.28)",
        boxShadow: "0 8px 32px rgba(15, 23, 42, 0.16)",
      }}>
        <i className="bi bi-arrow-up-short"></i>
      </a>}
    </div>
  );
}
