"use client";

import { units } from "@content/course.meta";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import IconBook2 from "@tabler/icons-react/icons/IconBook2";
import IconCircle from "@tabler/icons-react/icons/IconCircle";
import IconCircleCheck from "@tabler/icons-react/icons/IconCircleCheck";
import IconClock from "@tabler/icons-react/icons/IconClock";
import IconNotes from "@tabler/icons-react/icons/IconNotes";
import IconTargetArrow from "@tabler/icons-react/icons/IconTargetArrow";
import Link from "next/link";
import { useState } from "react";
import { useFragmentTarget } from "@/components/shell/fragment-target";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Overlay } from "@/components/ui/dialog";
import { AppIcon } from "@/components/ui/icon";
import { type Lesson, studyStageLabels } from "@/lib/schemas/lesson";
import {
  canFinish,
  examiner,
  mastery,
  student,
  useCourse,
  useLearner,
} from "@/lib/storage/store";

const href = (lesson: Lesson) =>
  `/course/${lesson.unitSlug}/${lesson.lessonSlug}`;
const hubAnchors = ["examiner-tour", ...units.map((unit) => unit.slug)];
export function Hub({ lessons }: { lessons: Lesson[] }) {
  useFragmentTarget(hubAnchors);
  const learner = useLearner();
  const profile = useCourse((state) => state.profile);
  const score = mastery(learner);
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
    (l) =>
      learner.lessons[l.id]?.complete &&
      canFinish(l, learner.lessons[l.id], learner.assessments),
  ).length;
  const stage = entry?.stage ?? 0;
  return (
    <main className="wrap app-page" id="main-content">
      <div className="page-head">
        <h1>Course curriculum</h1>
        {profile.id === student.id && (
          <p className="small-note">Sample learner profile</p>
        )}
      </div>
      {profile.id === examiner.id && <ExaminerTour reference={lessons[0]} />}
      <div className="course-overview">
        <section className="resume" aria-label="Next lesson">
          <div>
            <p className="week-label">
              {entry ? "Continue where you left off" : "Your next lesson"}
            </p>
            <h2>
              Lesson {next.lessonNumber} · {next.title}
            </h2>
            <p>
              {studyStageLabels[stage]}{" "}
              <span className="resume-time">
                ·{" "}
                {next.stageMinutes
                  .slice(stage)
                  .reduce((sum, value) => sum + value, 0)}{" "}
                min scheduled
              </span>
            </p>
          </div>
          <Link className="button primary" href={href(next)}>
            {entry?.complete
              ? "Review Lesson"
              : entry
                ? "Resume Lesson"
                : "Start Lesson"}{" "}
            <AppIcon glyph={IconArrowRight} inline />
          </Link>
        </section>
        <section className="stats" aria-label="Your course record">
          <div>
            <AppIcon glyph={IconBook2} />
            <span>
              Lessons completed<strong>{complete} / 8</strong>
            </span>
          </div>
          <div>
            <AppIcon glyph={IconTargetArrow} />
            <span>
              Mastery
              <strong>{score === null ? "Unassessed" : `${score}%`}</strong>
            </span>
          </div>
          <div>
            <AppIcon glyph={IconNotes} />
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
        </section>
      </div>
      <nav className="unit-jumps" aria-label="Jump to a week">
        {units.map((unit) => (
          <a href={`#${unit.slug}`} key={unit.slug}>
            Week {unit.week}
          </a>
        ))}
      </nav>
      <div className="unit-list">
        {units.map((unit) => {
          const members = lessons.filter((l) => l.unitSlug === unit.slug);
          const pct =
            (members.reduce((sum, l) => {
              const p = learner.lessons[l.id];
              return sum + (p?.visited?.length ?? (p ? 1 : 0)) / 4;
            }, 0) /
              members.length) *
            100;
          return (
            <Card
              className="unit-card"
              id={unit.slug}
              aria-labelledby={`${unit.slug}-heading`}
              tabIndex={-1}
              key={unit.slug}
            >
              <header>
                <div>
                  <p className="week-label">Week {unit.week}</p>
                  <h2 id={`${unit.slug}-heading`}>{unit.title}</h2>
                  <p className="muted">
                    {unit.nie} · {unit.clos.join(", ")}
                  </p>
                </div>
                <div className="unit-progress">
                  <strong>{Math.round(pct)}% stages visited</strong>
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
                <p className="muted">{unit.owner}</p>
              </div>
              {members.map((l) => {
                const p = learner.lessons[l.id];
                return (
                  <div className="lesson-row" key={l.id}>
                    <span className="row-icon">
                      {p?.complete ? (
                        <>
                          <AppIcon glyph={IconCircleCheck} />
                          <span className="sr-only">Completed</span>
                        </>
                      ) : p ? (
                        <>
                          <AppIcon glyph={IconClock} />
                          <span className="sr-only">In progress</span>
                        </>
                      ) : (
                        <>
                          <AppIcon glyph={IconCircle} />
                          <span className="sr-only">Not started</span>
                        </>
                      )}
                    </span>
                    <div>
                      <h3>{l.title}</h3>
                      <p className="small-note">
                        Lesson {l.lessonNumber} · {l.durationMinutes} min
                      </p>
                    </div>
                    <Link
                      className="button secondary"
                      href={href(l)}
                      aria-label={`${p?.complete ? "Review" : p ? "Resume" : "Start"} lesson ${l.lessonNumber}`}
                    >
                      {p?.complete ? "Review" : p ? "Resume" : "Start"}{" "}
                      <AppIcon glyph={IconArrowRight} inline />
                    </Link>
                  </div>
                );
              })}
            </Card>
          );
        })}
      </div>
    </main>
  );
}
function ExaminerTour({ reference }: { reference: Lesson }) {
  const [restart, setRestart] = useState(false);
  const reset = useCourse((state) => state.reset);
  return (
    <section
      className="examiner-tour surface"
      id="examiner-tour"
      tabIndex={-1}
      aria-labelledby="examiner-heading"
    >
      <div className="section-head">
        <div>
          <h2 id="examiner-heading">Examiner tour</h2>
          <p className="small-note">
            Use this profile for the demonstration. Sample records are labelled.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => setRestart(true)}
        >
          Restart tour
        </Button>
      </div>
      <ol className="tour-steps">
        <li>
          <Link href={`${href(reference)}?stage=concrete`}>
            1 · Observe the reference lesson
          </Link>
        </li>
        <li>
          <Link href={`${href(reference)}?stage=active#lesson-lab`}>
            2 · Run the particle lab
          </Link>
        </li>
        <li>
          <Link href="/#how-it-works">3 · Salt explorer</Link>
        </li>
        <li>
          <Link href="/course/forums">4 · Sample discussion</Link>
        </li>
        <li>
          <Link href="/course/progress#rubric">5 · SOLO rubric</Link>
        </li>
      </ol>
      <Overlay
        open={restart}
        onOpenChange={setRestart}
        title="Restart this examiner tour?"
        description="This clears the examiner profile’s local demonstration work."
      >
        <div className="actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setRestart(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (reset()) setRestart(false);
            }}
          >
            Clear examiner work
          </Button>
        </div>
      </Overlay>
    </section>
  );
}
