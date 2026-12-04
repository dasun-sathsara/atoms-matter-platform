"use client";

import { units } from "@content/course.meta";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  Target,
} from "lucide-react";
import Link from "next/link";
import { type Lesson, stageLabels } from "@/lib/schemas/lesson";
import { mastery, useLearner } from "@/lib/storage/store";

const href = (lesson: Lesson) =>
  `/course/${lesson.unitSlug}/${lesson.lessonSlug}`;
export function Hub({ lessons }: { lessons: Lesson[] }) {
  const learner = useLearner();
  const latest = lessons
    .filter(
      (lesson) =>
        learner.lessons[lesson.id] && !learner.lessons[lesson.id].complete,
    )
    .toSorted(
      (a, b) =>
        learner.lessons[b.id].updatedAt - learner.lessons[a.id].updatedAt,
    )[0];
  const next =
    latest ??
    lessons.find((lesson) => !learner.lessons[lesson.id]?.complete) ??
    lessons[0];
  const entry = learner.lessons[next.id];
  const complete = lessons.filter(
    (l) => learner.lessons[l.id]?.complete,
  ).length;
  const stage = entry?.stage ?? 0;
  return (
    <main className="wrap app-page" id="main-content">
      <div className="page-head">
        <h1>Course curriculum</h1>
        <p>Atoms, Molecules, and Matter · Grade 9 to 10 science bridge</p>
      </div>
      <section className="resume">
        <div>
          <p className="week-label">
            {entry ? "Continue where you left off" : "Your next lesson"}
          </p>
          <h2>
            Lesson {next.lessonNumber} · {next.title}
          </h2>
          <p>
            Stage {stage + 1} of 4 · {stageLabels[stage]}{" "}
            <span className="resume-time">
              · {[45, 35, 27, 8][stage]} min left
            </span>
          </p>
        </div>
        <Link className="button primary" href={href(next)}>
          {entry?.complete
            ? "Review Lesson"
            : entry
              ? "Resume Lesson"
              : "Start Lesson"}{" "}
          <ArrowRight size={19} />
        </Link>
      </section>
      <div className="stats">
        <div>
          <BookOpen />
          <span>
            Lessons completed<strong>{complete} / 8</strong>
          </span>
        </div>
        <div>
          <Target />
          <span>
            Mastery score<strong>{mastery(learner)}%</strong>
          </span>
        </div>
        <div>
          <FileText />
          <span>
            Journal entries
            <strong>
              {
                Object.values(learner.journal).filter((item) =>
                  item.text.trim(),
                ).length
              }{" "}
              / 4
            </strong>
          </span>
        </div>
      </div>
      <div className="unit-list">
        {units.map((unit) => {
          const members = lessons.filter((l) => l.unitSlug === unit.slug);
          const pct =
            (members.reduce((sum, l) => {
              const p = learner.lessons[l.id];
              return sum + (p?.complete ? 1 : (p?.stage ?? 0) / 2);
            }, 0) /
              members.length) *
            100;
          return (
            <section className="unit-card" id={unit.slug} key={unit.slug}>
              <header>
                <div>
                  <p className="week-label">Week {unit.week}</p>
                  <h2>{unit.title}</h2>
                  <p className="muted">
                    {unit.nie} · {unit.clos.join(", ")}
                  </p>
                </div>
                <div className="unit-progress">
                  <strong>{Math.min(pct, 100)}% viewed</strong>
                  <progress
                    value={Math.min(pct, 100)}
                    max={100}
                    aria-label={`Week ${unit.week} progress`}
                  />
                </div>
              </header>
              <div className="unit-meta">
                <div className="tags">
                  {unit.topics.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <p className="muted">
                  Designed by {unit.owner}
                  {unit.week > 1 && (
                    <span> · Recommended after Unit {unit.week - 1}</span>
                  )}
                </p>
              </div>
              {members.map((l) => {
                const p = learner.lessons[l.id];
                return (
                  <div className="lesson-row" key={l.id}>
                    <span className="row-icon">
                      {p?.complete ? (
                        <CheckCircle2 aria-label="Completed" />
                      ) : p ? (
                        <Clock3 aria-label="In progress" />
                      ) : (
                        <Circle aria-label="Not started" />
                      )}
                    </span>
                    <div>
                      <p className="small-note">
                        Lesson {l.lessonNumber} · {l.durationMinutes} min
                      </p>
                      <h3>{l.title}</h3>
                      <p className="muted">
                        {l.widget} · {l.enjoyment}
                      </p>
                    </div>
                    <Link
                      className="button secondary"
                      href={href(l)}
                      aria-label={`${p?.complete ? "Review" : p ? "Resume" : "Start"} lesson ${l.lessonNumber}`}
                    >
                      {p?.complete ? "Review" : p ? "Resume" : "Start"}{" "}
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </main>
  );
}
