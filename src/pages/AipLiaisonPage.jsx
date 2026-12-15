import Seo from "../components/Seo";
import AcademicHero from "../components/AcademicHero";

const LIAISON_APP_URL = "https://tvet-liaison-client.onrender.com/";

export default function AipLiaisonPage() {
  return (
    <main className="main ui-page-shell">
      <Seo
        title="AIP Liaison Book"
        description="Open the AIP Liaison Book for Rwanda TVET Board."
        path="/aip-liaison-book"
      />
      <AcademicHero
        title="AIP Liaison"
        description="Access the IAP Liaison Book from Rwanda TVET Board."
      />

      <section className="container py-4" aria-label="AIP Liaison Book">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <p className="mb-0 text-muted">
            The liaison book is provided by Rwanda TVET Board.
          </p>
          <a
            href={LIAISON_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-primary"
          >
            Open in a new tab
          </a>
        </div>
        <iframe
          src={LIAISON_APP_URL}
          title="AIP Liaison Book"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          style={{
            display: "block",
            width: "100%",
            height: "min(78vh, 900px)",
            minHeight: "620px",
            border: "1px solid rgba(15, 23, 42, 0.14)",
            borderRadius: "0.75rem",
            background: "#fff",
          }}
        />
      </section>
    </main>
  );
}
