import { Link } from "react-router-dom";
import "../pages/AcademicPage.css";

export default function AcademicHero({
  title,
  description,
  descriptionHtml,
  eyebrow,
  breadcrumbLabel,
  backgroundImage = "/assets/img/photos/csa1.jpg",
}) {
  const [titleLead, ...titleRest] = String(title || "").trim().split(/\s+/);

  return (
    <div className="page-title" data-aos="fade">
      <section
        className="academic-hero"
        style={{ backgroundImage: `url("${backgroundImage}")` }}
        aria-labelledby="academic-hero-title"
      >
        <div className="academic-hero-inner">
          <h1 id="academic-hero-title">
            <span className="academic-hero-lead">{titleLead}</span>
            {titleRest.length > 0 ? (
              <> <span className="academic-hero-highlight">{titleRest.join(" ")}</span></>
            ) : null}
          </h1>
          {descriptionHtml !== undefined ? (
            <div className="academic-hero-description" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
          ) : (
            <p className="academic-hero-description">
              {eyebrow && <><span>{eyebrow}</span><br /></>}
              {description}
            </p>
          )}
          <nav className="academic-hero-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{breadcrumbLabel || title}</span>
          </nav>
        </div>
      </section>
    </div>
  );
}
