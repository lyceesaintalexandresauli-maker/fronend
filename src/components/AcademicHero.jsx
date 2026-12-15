import { Link } from "react-router-dom";
import HeroTypingText from "./HeroTypingText";
import useGalleryHeroImage from "../hooks/useGalleryHeroImage";
import "../pages/AcademicPage.css";

export default function AcademicHero({
  title,
  description,
  descriptionHtml,
  eyebrow,
  breadcrumbLabel,
}) {
  const heroTitle = String(title || "Lycée Saint Alexandre Sauli").trim();
  const heroDescription = String(description || "").trim() ||
    "Discover learning, practical skills, and opportunities to grow in our school community.";
  const richDescription = typeof descriptionHtml === "string" ? descriptionHtml.trim() : "";
  const [titleLead, ...titleRest] = heroTitle.split(/\s+/);
  const slideshowImage = useGalleryHeroImage();

  return (
    <div className="page-title" data-aos="fade">
      <section
        className="academic-hero"
        aria-labelledby="academic-hero-title"
      >
        <div
          key={slideshowImage}
          className="academic-hero-slideshow-image"
          style={{ backgroundImage: `url("${slideshowImage}")` }}
          aria-hidden="true"
        />
        <div className="academic-hero-inner">
          <HeroTypingText text={eyebrow || heroTitle} />
          <h1 id="academic-hero-title">
            <span className="academic-hero-lead">{titleLead}</span>
            {titleRest.length > 0 ? (
              <> <span className="academic-hero-highlight">{titleRest.join(" ")}</span></>
            ) : null}
          </h1>
          {richDescription ? (
            <div className="academic-hero-description" dangerouslySetInnerHTML={{ __html: richDescription }} />
          ) : (
            <p className="academic-hero-description">{heroDescription}</p>
          )}
          <nav className="academic-hero-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{breadcrumbLabel || heroTitle}</span>
          </nav>
        </div>
        <aside className="academic-hero-panel" aria-label="School learning highlights">
          <div className="academic-hero-panel-heading">
            <span className="academic-hero-panel-icon"><i className="bi bi-mortarboard-fill" aria-hidden="true" /></span>
            <span><small>LYCÉE SAINT ALEXANDRE SAULI</small><strong>Learning in action</strong></span>
            <i className="bi bi-three-dots" aria-hidden="true" />
          </div>
          <div className="academic-hero-panel-row"><span className="academic-hero-panel-dot" /><span>Technical skills</span><i className="bi bi-check2" aria-hidden="true" /></div>
          <div className="academic-hero-panel-row"><span className="academic-hero-panel-dot" /><span>Creative thinking</span><i className="bi bi-check2" aria-hidden="true" /></div>
          <div className="academic-hero-panel-row"><span className="academic-hero-panel-dot" /><span>Community spirit</span><i className="bi bi-check2" aria-hidden="true" /></div>
          <div className="academic-hero-panel-footer"><i className="bi bi-stars" aria-hidden="true" /> Discipline <span>·</span> Excellence <span>·</span> Service</div>
        </aside>
      </section>
    </div>
  );
}
