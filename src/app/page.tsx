import { units } from "@content/course.meta";
import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { HeroLab, SaltExplorer } from "@/components/landing/labs";
import { Diagram } from "@/components/lesson/interactive";
import { Footer, MarketingNav } from "@/components/shell/chrome";
import { lessonOverview } from "@/lib/content";

export default function Home() {
  const lessons = lessonOverview();
  return (
    <>
      <MarketingNav />
      <main id="main-content">
        <section className="hero wrap">
          <div className="hero-copy">
            <h1>See inside matter.</h1>
            <p className="course-label">
              Sri Lankan G.C.E. O/L Science · Grade 9 to 10
            </p>
            <div className="actions">
              <Link className="button primary" href="/course">
                Open course <ArrowRight size={18} />
              </Link>
              <a className="button secondary" href="#curriculum">
                View curriculum <ArrowDown size={17} />
              </a>
            </div>
            <div className="hero-facts">4 weeks · 8 lessons · 45 min each</div>
          </div>
          <div className="hero-lab">
            <HeroLab />
          </div>
        </section>
        <section id="how-it-works" className="paper-section">
          <div className="wrap">
            <div className="section-intro">
              <h2>Kitchen salt, three ways</h2>
            </div>
            <SaltExplorer />
          </div>
        </section>
        <section id="curriculum" className="landing-section wrap">
          <div className="section-intro">
            <h2>Four-week curriculum</h2>
          </div>
          <div className="curriculum-grid">
            {units.map((unit, i) => (
              <Link
                className="unit-preview"
                key={unit.slug}
                href={`/course#${unit.slug}`}
              >
                <div>
                  <p className="week-label">Week {unit.week}</p>
                  <h3>{unit.title}</h3>
                  <ol>
                    {lessons
                      .filter((lesson) => lesson.unitSlug === unit.slug)
                      .map((lesson) => (
                        <li key={lesson.id}>{lesson.title}</li>
                      ))}
                  </ol>
                </div>
                <div className="motif">
                  <Diagram
                    src={`/images/${["particles", "shells", "periodic", "lattice"][i]}.svg`}
                    alt=""
                  />
                  <ArrowRight size={20} />
                </div>
              </Link>
            ))}
          </div>
          <details className="scope-note">
            <summary>NIE syllabus scope</summary>
            <p>
              Excludes Grade 10 Unit 7 calculations, Unit 10 §§10.3–10.4,
              quantitative periodic trends, and oxide chemistry.
            </p>
          </details>
        </section>
      </main>
      <Footer />
    </>
  );
}
