import { units } from "@content/course.meta";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import IconAtom from "@tabler/icons-react/icons/IconAtom";
import Link from "next/link";
import { HeatScene } from "@/components/art/heat-scene";
import { UnitEmblem } from "@/components/art/parts";
import { SaltScene } from "@/components/art/salt-scene";
import { SaltExplorer } from "@/components/landing/labs";
import { FragmentFocus } from "@/components/shell/fragment-focus";
import { Disclosure } from "@/components/ui/collapsible";
import { AppIcon } from "@/components/ui/icon";
import { lessonOverview } from "@/lib/content";
import "./landing.css";

export default function Home() {
  const lessons = lessonOverview();
  return (
    <div className="home">
      <FragmentFocus anchors={["how-it-works", "particle-lab", "curriculum"]} />
      <div id="how-it-works" tabIndex={-1} className="home-hero">
        <header className="home-wrap home-nav">
          <Link href="/" className="home-mark">
            <AppIcon glyph={IconAtom} size="feature" />
            Atoms &amp; Matter
          </Link>
          <nav aria-label="Page sections">
            <a href="#particle-lab">Heating</a>
            <a href="#salt-explorer">Salt up close</a>
            <a href="#curriculum">Curriculum</a>
          </nav>
          <Link className="home-profile" href="/login">
            Choose profile
          </Link>
        </header>
        <main id="main-content" tabIndex={-1}>
          <section className="home-wrap home-salt" aria-labelledby="home-title">
            <SaltScene />
          </section>
        </main>
      </div>

      <section
        id="particle-lab"
        tabIndex={-1}
        className="home-band home-heat"
        aria-labelledby="heat-title"
      >
        <div className="home-wrap">
          <div className="home-head">
            <h2 id="heat-title">Turn up the heat</h2>
            <p>
              Drag the temperature. The particles keep their size. Only the way
              they move changes.
            </p>
          </div>
          <HeatScene />
          <Link
            className="cta cta-ink"
            href="/course/unit-1-matter/heating-cooling-particle-motion?stage=concrete"
          >
            Start Lesson 1.1 <AppIcon glyph={IconArrowRight} inline />
          </Link>
        </div>
      </section>

      <section
        id="salt-explorer"
        tabIndex={-1}
        className="home-band home-explore"
        aria-labelledby="field-salt-title"
      >
        <div className="home-wrap">
          <SaltExplorer />
        </div>
      </section>

      <section
        id="curriculum"
        tabIndex={-1}
        className="home-band home-course"
        aria-labelledby="course-title"
      >
        <div className="home-wrap">
          <div className="home-head">
            <h2 id="course-title">Four weeks, four zoom levels</h2>
            <p>
              Eight lessons of 45 minutes, following the NIE syllabus for Grades
              9 and 10.
            </p>
          </div>
          <ol className="home-units">
            {units.map((unit) => (
              <li key={unit.slug}>
                <UnitEmblem week={unit.week} />
                <p>Week {unit.week}</p>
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
                          {lesson.title}
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ol>
          <Disclosure className="home-scope" label="NIE syllabus scope">
            <p>
              Excludes Grade 10 Unit 7 calculations, Unit 10 §§10.3–10.4,
              quantitative periodic trends, and oxide chemistry.
            </p>
          </Disclosure>
        </div>
      </section>

      <footer className="home-footer">
        <div className="home-wrap">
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
