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
import { Confirmation } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AppIcon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { type Lesson, studyStageLabels } from "@/lib/schemas/lesson";
import {
  canFinish,
  examiner,
  mastery,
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
  const isComplete = (l: Lesson) =>
    !!learner.lessons[l.id]?.complete &&
    canFinish(l, learner.lessons[l.id], learner.assessments);
  const complete = lessons.filter(isComplete).length;
  const stage = entry?.stage ?? 0;
  return (
    <main className="wrap app-page" id="main-content" tabIndex={-1}>
      <div className="page-head">
        <h1>Course curriculum</h1>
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
          <Button asChild variant="primary">
            <Link href={href(next)}>
              {entry?.complete
                ? "Review Lesson"
                : entry
                  ? "Resume Lesson"
                  : "Start Lesson"}{" "}
              <AppIcon glyph={IconArrowRight} inline />
            </Link>
          </Button>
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
      <div className="unit-list">
        {units.map((unit) => {
          const members = lessons.filter((l) => l.unitSlug === unit.slug);
          const donePct =
            (members.filter(isComplete).length / members.length) * 100;
          const visitedPct =
            (members.reduce((sum, l) => {
              const p = learner.lessons[l.id];
              const stages = new Set(p?.visited ?? (p ? [p.stage] : []));
              if (isComplete(l)) stages.add(3);
              return sum + stages.size / 4;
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
                <div className="unit-heading">
                  <div className="unit-title-row">
                    <span className="week-pill">Week {unit.week}</span>
                    <h2 id={`${unit.slug}-heading`}>{unit.title}</h2>
                  </div>
                  <p className="unit-meta-line">
                    {unit.nie} · {unit.clos.join(", ")} ·{" "}
                    {unit.topics.join(" · ")} · {unit.owner}
                  </p>
                </div>
                <div className="unit-progress">
                  <strong>{Math.round(donePct)}%</strong>
                  <span className="small-note">
                    completed · {Math.round(visitedPct)}% visited
                  </span>
                  <Progress
                    value={Math.min(donePct, 100)}
                    max={100}
                    aria-label={`Week ${unit.week} lessons completed: ${Math.round(donePct)} percent. Stages visited: ${Math.round(visitedPct)} percent.`}
                  />
                </div>
              </header>
              {members.map((l) => {
                const p = learner.lessons[l.id];
                const done = isComplete(l);
                return (
                  <div className="lesson-row" key={l.id}>
                    <span className="row-icon">
                      {done ? (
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
                    <Link className="lesson-row-link" href={href(l)}>
                      <div>
                        <h3>{l.title}</h3>
                        <p className="small-note">
                          Lesson {l.lessonNumber} · {l.durationMinutes} min
                        </p>
                      </div>
                      <span className="lesson-row-action">
                        {done ? "Review" : p ? "Resume" : "Start"}{" "}
                        <AppIcon glyph={IconArrowRight} inline />
                      </span>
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
    <section className="examiner-tour" aria-labelledby="examiner-tour">
      <h2 id="examiner-tour" tabIndex={-1}>
        Examiner tour
      </h2>
      <p className="small-note">
        This profile keeps demonstration work separate from learner profiles.
      </p>
      <ol className="tour-steps">
        <li>
          <Link href={`${href(reference)}?stage=concrete`}>
            Observe the reference lesson
          </Link>
        </li>
        <li>
          <Link href={`${href(reference)}?stage=active#lesson-lab`}>
            Run the particle lab
          </Link>
        </li>
        <li>
          <Link href="/#how-it-works">Salt explorer</Link>
        </li>
        <li>
          <Link href="/course/forums">Sample discussion</Link>
        </li>
        <li>
          <Link href="/course/progress#rubric">SOLO rubric</Link>
        </li>
      </ol>
      <Button
        type="button"
        variant="ghost"
        className="tour-reset"
        onClick={() => setRestart(true)}
      >
        Restart tour
      </Button>
      <Confirmation
        open={restart}
        onOpenChange={setRestart}
        title="Restart this examiner tour?"
        description="This clears the examiner profile’s local demonstration work."
        confirm="Clear examiner work"
        onConfirm={reset}
      />
    </section>
  );
}
