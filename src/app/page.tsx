import { units } from "@content/course.meta";
import IconArrowDown from "@tabler/icons-react/icons/IconArrowDown";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import Link from "next/link";
import { HeroLab, SaltExplorer } from "@/components/landing/labs";
import { Diagram } from "@/components/lesson/interactive";
import { Footer, MarketingNav } from "@/components/shell/chrome";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { lessonOverview } from "@/lib/content";

export default function Home() {
  const lessons = lessonOverview();
  return (
    <>
      <MarketingNav />
      <main id="main-content">
        <section className="hero-field">
          <div className="hero wrap">
            <div className="hero-copy">
              <h1>
                Atoms <span>&amp; Matter</span>
              </h1>
              <p className="course-label">
                Sri Lankan G.C.E. O/L Science · Grade 9 to 10
              </p>
              <div className="actions">
                <Button asChild variant="primary">
                  <Link href="/course">
                    Open course <AppIcon glyph={IconArrowRight} inline />
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  <a href="#curriculum">
                    View curriculum <AppIcon glyph={IconArrowDown} />
                  </a>
                </Button>
              </div>
              <div className="hero-facts">
                4 weeks · 8 lessons · 45 min each
              </div>
            </div>
            <div className="hero-lab">
              <HeroLab />
            </div>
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
                  <AppIcon glyph={IconArrowRight} inline />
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
