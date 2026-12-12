import { useState } from "react";
import Seo from "../components/Seo";
import AcademicHero from "../components/AcademicHero";
import "./AboutPage.css";

const INFO_PAGES = {
  mission: {
    title: "Mission",
    image: "/assets/img/photos/csa3.jpg",
    imageAlt: "Students learning together in a workshop",
    introCount: 2,
    body: [
      "Lycee Saint Alexandre Sauli De Muhura exists to provide a holistic Catholic education that forms the intellect, character, and spirit of every student entrusted to our care.",
      "We are committed to academic excellence across all our technical and general programs, ensuring that each learner acquires the knowledge, skills, and competences needed to thrive in higher education and the modern workplace.",
      "Our mission is rooted in the educational tradition of the Barnabite Fathers, who have always placed the formation of young people at the heart of their apostolate.",
      "We integrate Christian values into daily school life through prayer, pastoral care, and moral instruction, helping students grow into men and women of integrity and conscience.",
      "We promote discipline, respect, and responsibility as foundations for personal growth and healthy community life.",
      "We invest in qualified teachers and continuous professional development, because excellent educators are the cornerstone of excellent learning.",
      "We provide modern learning facilities, laboratories, and practical workshops that allow students to apply theory to real-world challenges.",
      "We encourage leadership, service, and civic responsibility, preparing students to contribute positively to Rwandan society and the wider world.",
      "We value partnership with parents and guardians, recognizing that education is a shared mission between school and family.",
      "We strive to be an inclusive community where every student is known, valued, and supported to reach their full potential.",
      "Ultimately, our mission is to form competent, ethical, and faith-filled graduates who will serve God and society with competence and compassion.",
    ],
  },
  vision: {
    title: "Vision",
    image: "/assets/img/photos/sod0.jpg",
    imageAlt: "Students reading together in the classroom",
    introCount: 3,
    body: [
      "Our vision is to be a leading Catholic secondary school in Rwanda, recognized for academic excellence, strong moral formation, and practical technical education.",
      "We aspire to be a school where faith and reason meet, where students learn to think critically while growing in Christian virtue.",
      "We envision a learning environment that combines modern technology with the timeless values of the Gospel.",
      "We see our graduates becoming leaders in software development, networking, fashion, accounting, and business — professionals who serve with integrity.",
      "We aim to be a model institution for the integration of technical education and Christian formation in the Eastern Province of Rwanda.",
      "We envision strong partnerships with universities, industry, and the local community that enrich the learning experience of our students.",
      "We strive for continuous improvement in our facilities, teaching methods, and student support services.",
      "We see our school as a place where every learner discovers their God-given talents and is empowered to develop them fully.",
      "We aspire to form a generation of young people who are academically excellent, morally upright, and socially responsible.",
      "We envision a school community marked by respect, joy, discipline, and mutual care.",
      "By the grace of God and the intercession of Saint Alexandre Sauli, we commit ourselves to this vision with faith and determination.",
    ],
  },
  goals: {
    title: "Goals",
    image: "/assets/img/photos/acc2.jpg",
    imageAlt: "Students studying in the classroom",
    introCount: 3,
    body: [
      "To achieve consistently high academic results across all national examinations and technical certifications.",
      "To develop a comprehensive curriculum that balances theoretical knowledge with practical, hands-on skills.",
      "To strengthen the spiritual and moral formation of every student through regular catechesis, retreats, and pastoral programs.",
      "To maintain a safe, well-equipped, and stimulating learning environment for all students.",
      "To attract, retain, and continuously develop highly qualified and dedicated teaching staff.",
      "To promote co-curricular activities such as sports, clubs, and cultural programs that develop the whole person.",
      "To foster strong partnerships with parents through regular communication and active engagement.",
      "To integrate modern technology into teaching and learning across all departments.",
      "To prepare students for successful transition to higher education, technical institutes, and the workforce.",
      "To promote environmental stewardship and community service as expressions of Christian responsibility.",
      "To ensure transparent and efficient school governance and financial management.",
      "To honor the legacy of Saint Alexandre Sauli through a school culture marked by faith, excellence, and service.",
    ],
    feature: {
      title: "Why Choose Our School?",
      image: "/assets/img/photos/csa3.jpg",
      description:
        "Our school brings together Catholic values, dedicated teachers, and practical learning to help students prepare for their next steps.",
      items: [
        "Qualified teachers",
        "A strong moral foundation",
        "Modern learning facilities",
        "Practical and technical skills",
      ],
    },
  },
  history: {
    title: "History",
    image: "/assets/img/sauli1.jfif",
    imageAlt: "Saint Alexandre Sauli",
    introCount: 2,
    body: [
      "Lycee Saint Alexandre Sauli De Muhura was founded under the spiritual guidance of the Barnabite Fathers, a religious congregation with a centuries-old tradition of education.",
      "The Barnabites were founded in 1530 in Milan, Italy, and have always placed the education of young people at the center of their mission.",
      "Our school was established to respond to the growing demand for quality secondary education in the Eastern Province of Rwanda, combining academic rigor with Christian values.",
      "From its earliest years, the school has welcomed students from diverse backgrounds, united by a shared commitment to learning and growth.",
      "The institution was named after Saint Alexandre Sauli, a Barnabite priest, bishop, and scholar (1534–1592), whose dedication to education and moral formation continues to inspire our community.",
      "Over the years, the school has grown in enrollment, programs, and infrastructure, while remaining faithful to its founding mission.",
      "Technical programs — including Software Development, Networking, Computer Systems, Fashion & Design, and Accounting — were introduced to meet the demands of the modern economy.",
      "Generations of graduates have gone on to serve in government, business, education, and the Church, carrying the values they learned at our school.",
      "The school has maintained strong ties with the Barnabite community, whose presence continues to shape its spiritual and educational direction.",
      "Today, Lycee Saint Alexandre Sauli De Muhura stands as a testament to the power of faith-based education to transform individuals and communities.",
      "Looking to the future, we remain committed to building on our heritage while embracing innovation and excellence in all that we do.",
    ],
    features: [
      {
        title: "Our Spiritual Family?",
        image: "/assets/img/sauli.jfif",
        description:
          "The Barnabite Fathers provide the spiritual foundation of our school. Their tradition of education, pastoral care, and moral guidance inspires our community.",
      },
      {
        title: "Our Patron",
        image: "/assets/img/sauli1.jfif",
        description:
          "Our school is named after Saint Alexandre Sauli, a Barnabite priest, bishop, and scholar whose dedication to education and spiritual formation continues to inspire our community.",
      },
    ],
  },
  accreditation: {
    title: "Accreditation",
    description:
      "Lycee Saint Alexandre Sauli de Muhura is a registered secondary school in Rwanda. For current accreditation records, approved programs, or official documentation, please contact the school administration.",
    feature: {
      title: "Academic Programs Offered",
      image: "/assets/img/photos/sod0.jpg",
      description:
        "Students can develop practical and academic skills through five career-focused programs:",
      items: [
        "Software Development",
        "Networking & Internet Technology",
        "Computer Systems & Architecture",
        "Fashion & Design",
        "Accounting & Business Management",
      ],
    },
  },
  organization: {
    title: "Organization",
    image: "/assets/img/photos/csa2.jpg",
    imageAlt: "Students working together in a school workshop",
    introCount: 1,
    body: [
      "Our school community works together to support learning and student wellbeing. School leaders guide academic and pastoral life, while teachers, support staff, students, families, and the Barnabite Fathers each contribute to a respectful and encouraging environment.",
      "This shared responsibility connects classroom learning with personal development and helps every student grow in knowledge, practical ability, and service.",
    ],
    subheading: "Who We Are",
    subtext:
      "Lycee Saint Alexandre Sauli de Muhura is a Catholic secondary school in Rwanda's Eastern Province. Guided by the Barnabite Fathers, we bring academic learning, practical skills, and Christian formation together.",
  },
  counselors: {
    title: "Counselors",
    description:
      "Students are encouraged to seek guidance when they need support with learning, personal development, or school life. Our pastoral and teaching teams work with students and families to help each learner feel supported and make steady progress.",
  },
};

function FeatureCard({ feature }) {
  return (
    <article className="about-feature-card">
      <img src={feature.image} alt="" loading="lazy" decoding="async" />
      <div>
        <h4>{feature.title}</h4>
        <p>{feature.description}</p>
        {feature.items ? (
          <ul>
            {feature.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

function InfoContent({ page }) {
  if (page.description) {
    return (
      <>
        <h3 className="about-info-heading">{page.title}</h3>
        <p className="about-info-description">{page.description}</p>
        {page.feature ? <FeatureCard feature={page.feature} /> : null}
      </>
    );
  }

  const intro = page.body.slice(0, page.introCount);
  const remaining = page.body.slice(page.introCount);

  return (
    <>
      <div className="about-info-intro">
        <img src={page.image} alt={page.imageAlt} loading="lazy" decoding="async" />
        <div>
          <h3 className="about-info-heading">{page.title}</h3>
          {intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      <div className="about-info-body">
        {remaining.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {page.subheading ? (
          <div className="about-info-subsection">
            <h4>{page.subheading}</h4>
            <p>{page.subtext}</p>
          </div>
        ) : null}
        {page.feature ? <FeatureCard feature={page.feature} /> : null}
        {page.features?.map((feature) => (
          <FeatureCard key={feature.title} feature={feature} />
        ))}
      </div>
    </>
  );
}

export default function AboutPage() {
  const [activeTab, setActiveTab] = useState("mission");
  const activePage = INFO_PAGES[activeTab];

  const selectAdjacentTab = (event, currentKey) => {
    const direction = ["ArrowDown", "ArrowRight"].includes(event.key)
      ? 1
      : ["ArrowUp", "ArrowLeft"].includes(event.key)
        ? -1
        : 0;
    if (!direction) return;

    event.preventDefault();
    const pageKeys = Object.keys(INFO_PAGES);
    const nextKey =
      pageKeys[(pageKeys.indexOf(currentKey) + direction + pageKeys.length) % pageKeys.length];
    setActiveTab(nextKey);
    document.getElementById(`about-tab-${nextKey}`)?.focus();
  };

  return (
    <main className="main ui-page-shell about-page">
      <Seo
        title="About"
        description="About Lycee Saint Alexandre Sauli de Muhura."
        path="/about"
      />

      <AcademicHero
        title="About Lycee Saint Alexandre Sauli"
        description="Lycee Saint Alexandre Sauli de Muhura forms the next generation through a Catholic education rooted in academic excellence, practical learning, and strong values. We help students build the knowledge and skills to contribute with confidence to their communities and Rwanda's future."
        breadcrumbLabel="About"
      />

      <section id="about-info-section" className="about-info-section">
        <div className="about-info-layout">
          <nav className="about-tab-panel" aria-label="About the school">
            <div className="custom-tab-menu" role="tablist" aria-label="About sections">
              {Object.entries(INFO_PAGES).map(([key, page]) => (
                <button
                  type="button"
                  key={key}
                  id={`about-tab-${key}`}
                  role="tab"
                  aria-selected={activeTab === key}
                  aria-controls="about-info-panel"
                  tabIndex={activeTab === key ? 0 : -1}
                  className={`custom-tab-btn${activeTab === key ? " active" : ""}`}
                  onClick={() => setActiveTab(key)}
                  onKeyDown={(event) => selectAdjacentTab(event, key)}
                >
                  {page.title}
                </button>
              ))}
            </div>
          </nav>

          <div className="about-info-content">
            <h2 className="about-info-title">About Lycee Saint Alexandre Sauli</h2>
            <div
              id="about-info-panel"
              className={`about-info-panel${activeTab === "counselors" ? " is-plain" : ""}`}
              role="tabpanel"
              aria-labelledby={`about-tab-${activeTab}`}
              key={activeTab}
            >
              <InfoContent page={activePage} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
