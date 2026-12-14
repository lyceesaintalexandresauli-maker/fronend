import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Seo from "../components/Seo";
import AcademicHero from "../components/AcademicHero";
import NavTree from "../components/NavTree";
import "./NewsPage.css";

const sectionNavigation = [
  { id: "section-events", label: "Events", href: "/events", children: [] },
  {
    id: "section-school-life",
    label: "School Life",
    href: null,
    children: [
      { id: "section-entertainment", label: "Entertainment", href: "/news#entertainment", children: [] },
      { id: "section-gallery", label: "Gallery", href: "/gallery", children: [] },
    ],
  },
  {
    id: "section-innovations",
    label: "Innovations",
    href: null,
    children: [
      {
        id: "section-ict",
        label: "ICT",
        href: null,
        children: [
          { id: "section-sod", label: "Software Development (SOD)", href: "/sod", children: [] },
          { id: "section-csa", label: "Computer Systems & Architecture (CSA)", href: "/csa", children: [] },
          { id: "section-nit", label: "Networking & Internet Technology (NIT)", href: "/nit", children: [] },
        ],
      },
      { id: "section-fad", label: "FAD", href: "/fad", children: [] },
      { id: "section-acc", label: "ACC", href: "/acc", children: [] },
    ],
  },
];

const galleryImages = [
  {
    title: "Learning together",
    category: "School life",
    src: "/assets/img/news/news-01.jpg",
    alt: "Students reading together in their classroom",
  },
  {
    title: "Digital skills in action",
    category: "ICT",
    src: "/assets/img/news/news-02.jpg",
    alt: "Students learning computer skills at their laptops",
  },
  {
    title: "Focused on learning",
    category: "Classroom",
    src: "/assets/img/news/news-03.jpg",
    alt: "Students focused on their lessons in class",
  },
  {
    title: "Designing with skill",
    category: "Fashion Design",
    src: "/assets/img/news/news-04.jpg",
    alt: "Fashion Design students practicing at sewing machines",
  },
  {
    title: "Building technology together",
    category: "Computer Systems",
    src: "/assets/img/news/news-05.jpg",
    alt: "Students collaborating around a computer system",
  },
];

const newsImageSlides = [
  ...galleryImages,
  {
    title: "Networking students learning at computers",
    category: "Networking",
    src: "/assets/img/photos/nit1.jpg",
    alt: "Networking students learning at computers",
  },
];

const heroSlideshowImages = galleryImages.map((image) => image.src);

const newsItems = [
  {
    category: "Entertainment",
    title: "Creativity and community at school",
    description: "Discover performances, celebrations, and creative moments from student life.",
    href: "/gallery",
    image: galleryImages[0].src,
    imageAlt: galleryImages[0].alt,
  },
  {
    category: "Gallery",
    title: "Moments from our school community",
    description: "Browse photographs and stories from students, programs, and everyday school life.",
    href: "/gallery",
    image: galleryImages[2].src,
    imageAlt: galleryImages[2].alt,
  },
  {
    category: "Software Development (SOD)",
    title: "Software Development",
    description: "Build practical skills in programming and software design.",
    href: "/sod",
    image: galleryImages[1].src,
    imageAlt: galleryImages[1].alt,
  },
  {
    category: "Computer Systems & Architecture (CSA)",
    title: "Computer Systems & Architecture",
    description: "Explore computer hardware, software, servicing, and support.",
    href: "/csa",
    image: galleryImages[4].src,
    imageAlt: galleryImages[4].alt,
  },
  {
    category: "Networking & Internet Technology (NIT)",
    title: "Networking & Internet Technology",
    description: "Develop practical skills in networks, connectivity, and internet technology.",
    href: "/nit",
    image: "/assets/img/photos/nit1.jpg",
    imageAlt: "Networking students learning at computers",
  },
  {
    category: "FAD",
    title: "Fashion Design",
    description: "Explore clothing, accessories, and footwear through creative design.",
    href: "/fad",
    image: galleryImages[3].src,
    imageAlt: galleryImages[3].alt,
  },
  {
    category: "ACC",
    title: "Accounting",
    description: "Build practical and theoretical skills in accounting and business.",
    href: "/acc",
    image: galleryImages[2].src,
    imageAlt: galleryImages[2].alt,
  },
];

function NewsCard({ item }) {
  return (
    <article className="news-feed-card" id={item.category === "Entertainment" ? "entertainment" : undefined}>
      <Link to={item.href} className="news-feed-image-link" tabIndex={-1} aria-hidden="true">
        <NewsSlideshowImage images={newsImageSlides} initialSrc={item.image} loading="lazy" />
      </Link>
      <div className="news-feed-copy">
        <span className="news-feed-category">{item.category}</span>
        <h3><Link to={item.href}>{item.title}</Link></h3>
        <p>{item.description}</p>
        <Link to={item.href} className="news-feed-read-more">
          Explore <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function NewsSlideshowImage({ images, initialSrc, loading = "lazy" }) {
  const [slideIndex, setSlideIndex] = useState(() => {
    const initialIndex = images.findIndex((image) => image.src === initialSrc);
    return initialIndex === -1 ? 0 : initialIndex;
  });
  const currentImage = images[slideIndex];
  const [isVisible, setIsVisible] = useState(false);
  const imageRef = useRef(null);

  useEffect(() => {
    const image = imageRef.current;
    if (!image || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, { rootMargin: "200px" });
    observer.observe(image);
    return () => observer.disconnect();
  }, [currentImage.src]);

  useEffect(() => {
    if (images.length < 2 || !isVisible) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setSlideIndex((index) => (index + 1) % images.length);
      }
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [images.length, isVisible]);

  return (
    <img
      ref={imageRef}
      key={currentImage.src}
      src={currentImage.src}
      alt={currentImage.alt}
      loading={loading}
      decoding="async"
    />
  );
}

function GalleryGrid() {
  return (
    <div className="news-gallery-grid">
      {galleryImages.map((image, index) => (
        <Link
          to="/gallery"
          className={`news-gallery-card${index === 0 ? " news-gallery-card-featured" : ""}`}
          key={image.src}
        >
          <NewsSlideshowImage images={newsImageSlides} initialSrc={image.src} />
          <span className="news-gallery-card-shade" aria-hidden="true" />
          <span className="news-gallery-card-copy">
            <span>{image.category}</span>
            <strong>{image.title}</strong>
          </span>
          <span className="news-gallery-card-open" aria-hidden="true">
            <i className="bi bi-arrow-up-right" />
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function NewsPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <main className="main news-dashboard">
      <Seo
        title="News & School Life"
        description="Explore school events, student life, the gallery, and technical programs at Lycee Saint Alexandre Sauli de Muhura."
        path="/news"
      />

      <AcademicHero
        title="News & School Life"
        description="Stories, student life, and the practical learning that brings our school community together."
        breadcrumbLabel="News"
        backgroundImages={heroSlideshowImages}
      />

      <div className="container news-dashboard-container">
        <section className="news-dashboard-section" aria-labelledby="news-feed-heading">
          <div className="news-dashboard-section-heading">
            <div>
              <span className="news-dashboard-section-kicker">LATEST FROM OUR COMMUNITY</span>
              <h2 id="news-feed-heading">Explore the stories</h2>
            </div>
            <p>Browse school life and discover the programs shaping our students.</p>
          </div>

          <nav className="news-section-navigation" aria-label="News categories">
            <NavTree items={sectionNavigation} />
          </nav>

          <div className="news-feed-grid" aria-live="polite">
            {newsItems.map((item) => <NewsCard item={item} key={item.category} />)}
          </div>

          <section className="news-gallery-section" aria-labelledby="news-gallery-heading">
            <div className="news-dashboard-section-heading">
              <div>
                <span className="news-dashboard-section-kicker">MOMENTS FROM OUR COMMUNITY</span>
                <h2 id="news-gallery-heading">School Gallery</h2>
              </div>
              <Link to="/gallery" className="news-gallery-view-all">
                View all photos <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>
            <GalleryGrid />
          </section>
        </section>
      </div>
    </main>
  );
}
