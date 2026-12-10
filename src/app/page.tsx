import { units } from "@content/course.meta";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import IconAtom from "@tabler/icons-react/icons/IconAtom";
import Link from "next/link";
import { ParticleLab, SaltExplorer } from "@/components/landing/labs";
import { FragmentFocus } from "@/components/shell/fragment-focus";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/collapsible";
import { AppIcon } from "@/components/ui/icon";
import { lessonOverview } from "@/lib/content";
import "./field-guide.css";

export default function Home() {
  const lessons = lessonOverview();
  return (
    <div className="field-guide">
      <FragmentFocus anchors={["how-it-works", "particle-lab", "curriculum"]} />
      <header className="field-header">
        <div className="field-wrap field-header-inner">
          <Link href="/" className="field-mark">
            <AppIcon glyph={IconAtom} size="feature" />
            Atoms &amp; Matter
          </Link>
          <nav aria-label="Page sections">
            <a href="#how-it-works">Salt explorer</a>
            <a href="#particle-lab">Particle lab</a>
            <a href="#curriculum">Curriculum</a>
          </nav>
          <Link className="field-profile" href="/login">
            Choose profile
          </Link>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="field-wrap">
        <section className="field-masthead" aria-labelledby="field-title">
          <div className="field-lead">
            <h1 id="field-title">
              Atoms{" "}
              <span>
                <b>&amp;</b> Matter
              </span>
            </h1>
            <p className="field-summary">
              Heat water, build atoms, and explain why salt water conducts — an
              interactive chemistry bridge for Sri Lankan O/L Science (Grades
              9–10).
            </p>
            <div className="field-entry">
              <Button asChild variant="primary">
                <Link href="/course">
                  Start learning <AppIcon glyph={IconArrowRight} inline />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/login#examiner-preview">Examiner preview</Link>
              </Button>
            </div>
            <ul className="field-facts" aria-label="Course length">
              <li>
                <strong>4</strong> units
              </li>
              <li>
                <strong>8</strong> lessons
              </li>
              <li>
                <strong>45</strong> min per lesson
              </li>
              <li>
                <strong>NIE</strong> Grades 9–10
              </li>
            </ul>
          </div>
          <figure
            className="field-specimen"
            aria-labelledby="field-specimen-title"
          >
            <div className="field-specimen-view">
              <div className="field-specimen-note">
                <span id="field-specimen-title">Solid sodium chloride</span>
                <span>Structural model</span>
              </div>
              {/* biome-ignore lint/performance/noImgElement: A local vector has its intrinsic dimensions and needs no raster optimisation. */}
              <img
                src="/images/salt-specimen.svg"
                width={690}
                height={568}
                alt="In the cubic sodium chloride lattice, smaller sodium ions and larger chloride ions alternate in all three directions."
                fetchPriority="high"
              />
            </div>
            <figcaption>
              <ul className="field-ion-key" aria-label="Ion key">
                <li>
                  <span data-ion="sodium" /> Sodium ion <b>Na⁺</b>
                </li>
                <li>
                  <span data-ion="chloride" /> Chloride ion <b>Cl⁻</b>
                </li>
              </ul>
              <a className="field-text-link" href="#how-it-works">
                Test this salt in a circuit ↓
              </a>
            </figcaption>
          </figure>
        </section>

        <section
          id="how-it-works"
          tabIndex={-1}
          className="field-section field-salt"
          aria-labelledby="field-salt-title"
        >
          <header className="field-section-head">
            <h2 id="field-salt-title">Salt in a circuit</h2>
            <p>
              Switch the sample to compare what the bulb does and how the ions
              are arranged.
            </p>
          </header>
          <SaltExplorer />
        </section>

        <section
          id="particle-lab"
          tabIndex={-1}
          className="field-section field-particle"
          aria-labelledby="field-particle-title"
        >
          <header className="field-section-head">
            <h2 id="field-particle-title">Heat and compress</h2>
            <Link
              className="field-text-link"
              href="/course/unit-1-matter/heating-cooling-particle-motion?stage=concrete"
            >
              Read Lesson 1.1
            </Link>
          </header>
          <ParticleLab />
        </section>

        <section
          id="curriculum"
          tabIndex={-1}
          className="field-section field-curriculum"
          aria-labelledby="field-curriculum-title"
        >
          <header className="field-section-head">
            <h2 id="field-curriculum-title">Course curriculum</h2>
            <Link className="field-text-link" href="/course">
              Open course
            </Link>
          </header>
          <ol className="field-unit-list">
            {units.map((unit) => (
              <li key={unit.slug}>
                <p className="field-unit-week">Week {unit.week}</p>
                <h3>
                  <Link href={`/course#${unit.slug}`}>{unit.title}</Link>
                </h3>
                <ul>
                  {lessons
                    .filter((lesson) => lesson.unitSlug === unit.slug)
                    .map((lesson) => (
                      <li key={lesson.id}>
                        <Link
                          href={`/course/${lesson.unitSlug}/${lesson.lessonSlug}`}
                        >
                          <span>{lesson.title}</span>
                          <AppIcon glyph={IconArrowRight} size="small" inline />
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ol>
          <Disclosure className="field-scope" label="NIE syllabus scope">
            <p>
              Excludes Grade 10 Unit 7 calculations, Unit 10 §§10.3–10.4,
              quantitative periodic trends, and oxide chemistry.
            </p>
          </Disclosure>
        </section>
      </main>
      <footer className="field-footer">
        <div className="field-wrap">
          <p>
            <strong>Atoms &amp; Matter</strong>
            <span>IS 4000 · Group 08 · University of Moratuwa</span>
          </p>
          <nav aria-label="Course resources">
            <Link href="/course">Course curriculum</Link>
            <Link href="/course/glossary">Glossary</Link>
            <Link href="/login">Demo profiles</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
