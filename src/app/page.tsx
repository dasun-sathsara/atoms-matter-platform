import { units } from "@content/course.meta";
import { ArrowDown, ArrowRight, Atom, BookOpen, Clock3 } from "lucide-react";
import Link from "next/link";
import { HeroLab, SaltExplorer, StudyTools } from "@/components/landing/labs";
import { Diagram } from "@/components/lesson/interactive";
import { ExaminerLink, Footer, MarketingNav } from "@/components/shell/chrome";
import { lessonOverview } from "@/lib/content";

export default function Home() {
  const lessons = lessonOverview();
  return (
    <>
      <MarketingNav />
      <main id="main-content">
        <section className="hero wrap" data-enter>
          <div className="hero-copy">
            <p className="hero-context">
              <Atom size={17} aria-hidden /> Sri Lankan G.C.E. O/L Science ·
              Grade 9 to 10
            </p>
            <h1>See inside matter before Grade 10 starts.</h1>
            <p className="lede">
              Four visual units on particles, atoms, periodic patterns and
              chemical bonds. Built for phones, shared devices and slow mobile
              data.
            </p>
            <div className="actions">
              <Link className="button primary" href="/course">
                Start Unit 1 Free <ArrowRight size={18} />
              </Link>
              <a className="button secondary" href="#curriculum">
                Browse 4-Week Plan <ArrowDown size={17} />
              </a>
            </div>
            <div className="hero-facts">
              <span>
                <BookOpen size={16} /> 4 units · 8 lessons
              </span>
              <span>
                <Clock3 size={16} /> 45 min each
              </span>
              <span>Free &amp; open source</span>
            </div>
          </div>
          <div className="hero-lab" data-visual>
            <HeroLab />
          </div>
        </section>
        <section id="how-it-works" className="paper-section">
          <div className="wrap">
            <div className="section-intro">
              <h2>
                Connect what you see, how particles move, and what symbols mean.
              </h2>
              <p>Try all three views with a familiar sample: kitchen salt.</p>
            </div>
            <SaltExplorer />
          </div>
        </section>
        <section id="curriculum" className="landing-section wrap">
          <div className="section-intro">
            <h2>Four equal units following the NIE syllabus.</h2>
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
                  <p className="muted">{unit.nie}</p>
                  <ol>
                    {lessons
                      .filter((l) => l.unitSlug === unit.slug)
                      .map((l) => (
                        <li key={l.id}>{l.title}</li>
                      ))}
                  </ol>
                  <small>
                    {lessons.find((l) => l.unitSlug === unit.slug)?.widget}
                  </small>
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
          <p className="scope-note">
            The course covers particle models, shells, formulae and basic
            bonding. It excludes Grade 10 Unit 7 calculations, Unit 10
            §§10.3–10.4, quantitative periodic trends and oxide chemistry.
          </p>
        </section>
        <section id="study" className="paper-section">
          <div className="wrap">
            <div className="section-intro">
              <h2>Works on a shared phone and slow mobile data.</h2>
            </div>
            <StudyTools />
          </div>
        </section>
        <section className="wrap closing">
          <h2>Ready to bridge Grade 9 to Grade 10?</h2>
          <div className="actions">
            <Link className="button primary" href="/course">
              Open Course Hub <ArrowRight size={17} />
            </Link>
            <ExaminerLink />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
