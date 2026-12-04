"use client";

import { peerChecklist } from "@content/seed-community";
import {
  ArrowLeft,
  ArrowRight,
  MessageSquare,
  NotebookPen,
  Pause,
  Play,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import {
  type QuizQuestion,
  rubricDescriptions,
  soloLevels,
} from "@/lib/schemas/lesson";
import { useCourse, useLearner } from "@/lib/storage/store";
import { Diagram } from "./interactive";
import { useLesson } from "./workspace";

export function Prediction({ prompt }: { prompt: string }) {
  const { lesson } = useLesson();
  const value = useLearner().lessons[lesson.id]?.prediction ?? "";
  const save = useCourse((state) => state.lesson);
  return (
    <label className="prediction">
      {prompt}
      <textarea
        rows={3}
        value={value}
        maxLength={1000}
        onChange={(event) =>
          save(lesson.id, { prediction: event.target.value })
        }
        placeholder="Write your prediction here."
      />
    </label>
  );
}
export function DiagnosticProbe({
  id,
  question,
  options,
  revealNote,
}: {
  id: string;
  question: string;
  options: string[];
  revealNote: string;
}) {
  const { lesson } = useLesson();
  const saved = useLearner().lessons[lesson.id]?.answers[id];
  const answer = useCourse((state) => state.answer);
  return (
    <fieldset className="question diagnostic">
      <legend>{question}</legend>
      <div className="question-options">
        {options.map((label, i) => (
          <label key={label}>
            <input
              type="radio"
              name={id}
              checked={saved === i}
              onChange={() => {
                if (saved === undefined) answer(lesson.id, id, i);
              }}
              disabled={saved !== undefined && saved !== i}
            />
            {label}
          </label>
        ))}
      </div>
      {saved !== undefined && (
        <p className="notice" role="status">
          {revealNote}
        </p>
      )}
    </fieldset>
  );
}
export function FormativeCheck({
  id,
  questions,
  onAnswer,
}: {
  id: string;
  questions: QuizQuestion[];
  onAnswer?: (score: number) => void;
}) {
  const { lesson } = useLesson();
  const saved = useLearner().lessons[lesson.id]?.answers ?? {};
  const answer = useCourse((state) => state.answer);
  return (
    <section className="formative">
      <h3>Check your explanation</h3>
      {questions.map((question) => {
        const key = `${id}-${question.id}`;
        const selected = saved[key];
        const feedback = question.options[selected];
        return (
          <fieldset key={question.id} className="question">
            <legend>{question.question}</legend>
            <div className="question-options">
              {question.options.map((option, i) => (
                <label key={option.label}>
                  <input
                    type="radio"
                    name={key}
                    checked={selected === i}
                    onChange={() => {
                      answer(lesson.id, key, i);
                      const correct = questions.filter(
                        (q) =>
                          q.options[
                            q.id === question.id ? i : saved[`${id}-${q.id}`]
                          ]?.correct,
                      ).length;
                      onAnswer?.(
                        Math.round((correct / questions.length) * 100),
                      );
                    }}
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {feedback && (
              <p
                className={feedback.correct ? "notice correct" : "notice"}
                role="status"
              >
                {feedback.feedback}
              </p>
            )}
          </fieldset>
        );
      })}
    </section>
  );
}
export function MasteryCheck({
  id,
  unitWeight,
  questions,
  writtenPrompt,
  soloRubric = rubricDescriptions,
}: {
  id: string;
  unitWeight: number;
  questions: QuizQuestion[];
  writtenPrompt: string;
  soloRubric?: string[];
}) {
  const learner = useLearner();
  const save = useCourse((state) => state.writing);
  const score = useCourse((state) => state.score);
  return (
    <section className="mastery-check">
      <h3>Mastery Check · {unitWeight}% of course</h3>
      <FormativeCheck
        id={id}
        questions={questions}
        onAnswer={(value) => score(id, value)}
      />
      <label>
        {writtenPrompt}
        <textarea
          rows={5}
          value={learner.written[id] ?? ""}
          onChange={(e) => save(id, e.target.value)}
        />
      </label>
      <h4>Compare your response with the SOLO rubric</h4>
      <dl>
        {soloLevels.map((level, i) => (
          <div key={level}>
            <dt>{level}</dt>
            <dd>{soloRubric[i]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function AnimatedDiagram({
  steps,
}: {
  steps: { image: string; caption: string }[];
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const staticMode = useStaticMode();
  useEffect(() => {
    if (staticMode || !playing || steps.length < 2) return;
    const timer = window.setInterval(
      () => setStep((value) => (value + 1) % steps.length),
      1800,
    );
    return () => window.clearInterval(timer);
  }, [staticMode, playing, steps.length]);
  if (!steps.length) return null;
  if (staticMode)
    return (
      <div className="diagram-steps">
        {steps.map((item) => (
          <figure key={item.caption}>
            <Diagram src={item.image} alt={item.caption} />
            <figcaption>{item.caption}</figcaption>
          </figure>
        ))}
      </div>
    );
  return (
    <figure className="animated-diagram">
      <Diagram src={steps[step].image} alt={steps[step].caption} />
      <figcaption>{steps[step].caption}</figcaption>
      <div className="actions">
        <button
          className="icon-button"
          type="button"
          aria-label="Previous diagram"
          onClick={() => setStep((step + steps.length - 1) % steps.length)}
        >
          <ArrowLeft size={18} />
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label={playing ? "Pause diagram" : "Play diagram"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label="Next diagram"
          onClick={() => setStep((step + 1) % steps.length)}
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </figure>
  );
}
export function EnjoymentCard({
  kind,
  title,
  items,
}: {
  kind: "poll" | "board" | "song" | "bingo" | "game";
  title: string;
  items: { question: string; options?: string[]; note: string }[];
}) {
  const { lesson } = useLesson();
  const answers = useLearner().lessons[lesson.id]?.answers;
  const answer = useCourse((state) => state.answer);
  return (
    <section className="enjoyment">
      <h3>{title}</h3>
      {items.map((item, index) => {
        const key = `enjoyment-${kind}-${index}`;
        if (!item.options?.length)
          return (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.note}</p>
            </details>
          );
        return (
          <fieldset className="question" key={item.question}>
            <legend>{item.question}</legend>
            <div className="question-options">
              {item.options.map((option, i) => (
                <label key={option}>
                  <input
                    name={key}
                    type="radio"
                    checked={answers?.[key] === i}
                    onChange={() => answer(lesson.id, key, i)}
                  />
                  {option}
                </label>
              ))}
            </div>
            {answers?.[key] !== undefined && <p role="status">{item.note}</p>}
          </fieldset>
        );
      })}
    </section>
  );
}
export function ForumPrompt({
  threadId,
  title,
  prompt,
  checklist = peerChecklist,
}: {
  threadId: string;
  title: string;
  prompt: string;
  checklist?: string[];
}) {
  const { open } = useLesson();
  return (
    <aside className="practice-callout">
      <h3>{title}</h3>
      <p>{prompt}</p>
      <ol>
        {checklist.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
      <button
        className="button secondary"
        type="button"
        onClick={() => open("forum", threadId)}
      >
        <MessageSquare size={18} /> Open discussion
      </button>
    </aside>
  );
}
export function JournalPrompt({
  week,
  prompt,
}: {
  week: number;
  prompt: string;
}) {
  const { open } = useLesson();
  return (
    <aside className="practice-callout">
      <h3>Week {week} reflection</h3>
      <p>{prompt}</p>
      <button
        className="button secondary"
        type="button"
        onClick={() => open("journal")}
      >
        <NotebookPen size={18} /> Open My Journal
      </button>
    </aside>
  );
}
export function VideoEmbed({
  src,
  poster,
  title,
  duration,
  transcriptFallback,
}: {
  src: string;
  poster: string;
  title: string;
  duration: string;
  transcriptFallback: string;
}) {
  const [active, setActive] = useState(false);
  const staticMode = useStaticMode();
  const local = /^\/(?!\/)[\w/.-]+\.mp4$/.test(src);
  const allowed =
    local ||
    /^https:\/\/(www\.youtube-nocookie\.com\/embed\/|www\.youtube\.com\/embed\/|player\.vimeo\.com\/video\/)[\w-]+$/.test(
      src,
    );
  return (
    <section className="video-block">
      <h3>
        {title} · {duration}
      </h3>
      {active && !staticMode && allowed ? (
        local ? (
          // biome-ignore lint/a11y/useMediaCaption: the supplied transcript appears directly below the supplementary video.
          <video controls autoPlay src={src} />
        ) : (
          <iframe
            title={title}
            src={src}
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        )
      ) : (
        <>
          <Diagram src={poster} alt={title} />
          {!staticMode && allowed && (
            <button
              className="button primary"
              type="button"
              onClick={() => setActive(true)}
            >
              <Play size={17} /> Play supplementary clip
            </button>
          )}
        </>
      )}
      <details open={staticMode}>
        <summary>Transcript</summary>
        <p>{transcriptFallback}</p>
      </details>
    </section>
  );
}
