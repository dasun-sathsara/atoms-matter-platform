"use client";

import { peerChecklist } from "@content/seed-community";
import IconArrowLeft from "@tabler/icons-react/icons/IconArrowLeft";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import IconCircleCheck from "@tabler/icons-react/icons/IconCircleCheck";
import IconClipboardCheck from "@tabler/icons-react/icons/IconClipboardCheck";
import IconMessageCircle from "@tabler/icons-react/icons/IconMessageCircle";
import IconNotebook from "@tabler/icons-react/icons/IconNotebook";
import IconPlayerPause from "@tabler/icons-react/icons/IconPlayerPause";
import IconPlayerPlay from "@tabler/icons-react/icons/IconPlayerPlay";
import { useEffect, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect, Textarea } from "@/components/ui/fields";
import { AppIcon } from "@/components/ui/icon";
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
      <Textarea
        rows={3}
        value={value}
        maxLength={1000}
        onChange={(event) =>
          save(lesson.id, { prediction: event.target.value })
        }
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
            <Input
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
  onAttempt,
  insideMastery = false,
}: {
  id: string;
  questions: QuizQuestion[];
  onAttempt?: () => void;
  insideMastery?: boolean;
}) {
  const { lesson } = useLesson();
  const saved = useLearner().lessons[lesson.id]?.answers ?? {};
  const answer = useCourse((state) => state.answer);
  return (
    <section className="formative">
      {!insideMastery && <h3>Check your explanation</h3>}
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
                  <Input
                    type="radio"
                    name={key}
                    checked={selected === i}
                    onChange={() => {
                      answer(lesson.id, key, i);
                      onAttempt?.();
                    }}
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {feedback && (
              <Alert className={feedback.correct ? "correct" : undefined}>
                {feedback.feedback}
              </Alert>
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
  title = "Mastery check",
  questions,
  writtenPrompt,
  soloRubric = rubricDescriptions,
  examples,
  evidence,
}: {
  id: string;
  unitWeight: number;
  title?: string;
  questions: QuizQuestion[];
  writtenPrompt: string;
  soloRubric?: string[];
  examples: string[];
  evidence: Record<string, string>;
}) {
  const { lesson } = useLesson();
  const learner = useLearner();
  const save = useCourse((state) => state.writing);
  const assess = useCourse((state) => state.assess);
  const retake = useCourse((state) => state.beginRetake);
  const answers = learner.lessons[lesson.id]?.answers ?? {};
  const written = learner.written[id] ?? "";
  const selected = questions.filter(
    (question) => answers[`${id}-${question.id}`] !== undefined,
  );
  const correct = (question: QuizQuestion) =>
    Boolean(question.options[answers[`${id}-${question.id}`]]?.correct);
  const score = Math.round(
    (100 * questions.filter(correct).length) / questions.length,
  );
  const submitted = learner.assessments[id];
  function submit() {
    const byOutcome: Record<string, number> = {};
    for (const outcome of new Set(Object.values(evidence))) {
      const group = questions.filter(
        (question) => evidence[question.id] === outcome,
      );
      if (group.length)
        byOutcome[outcome] = Math.round(
          (100 * group.filter(correct).length) / group.length,
        );
    }
    const selfAssessment = soloLevels.find(
      (level) => level === learner.written[`${id}-solo`],
    );
    if (!selfAssessment) return;
    assess(id, {
      status: "submitted",
      score,
      evidence: byOutcome,
      writtenResponse: written,
      selfAssessment,
    });
  }
  return (
    <section
      className="mastery-check"
      id={`checkpoint-${id}`}
      aria-labelledby={`${id}-heading`}
    >
      <header className="assessment-head">
        <AppIcon glyph={IconClipboardCheck} size="feature" />
        <h3 id={`${id}-heading`} tabIndex={-1}>
          {title}
        </h3>
        <span className="assessment-weight">{unitWeight}% of course</span>
      </header>
      <FormativeCheck
        id={id}
        insideMastery
        questions={questions}
        onAttempt={() => {
          if (!submitted)
            assess(id, { status: "provisional", score: 0, evidence: {} });
        }}
      />
      <div className="assessment-reflection">
        <h4>Written response</h4>
        <label>
          {writtenPrompt}
          <span className="small-note">
            Saved in this browser. Keep personal details out of your response.
          </span>
          <Textarea
            rows={5}
            maxLength={4000}
            value={written}
            onChange={(e) => save(id, e.target.value)}
          />
        </label>
        <details className="solo-examples">
          <summary>SOLO rubric and examples</summary>
          <dl>
            {soloLevels.map((level, i) => (
              <div key={level}>
                <dt>{level}</dt>
                <dd>{soloRubric[i]}</dd>
                <dd>{examples[i]}</dd>
              </div>
            ))}
          </dl>
        </details>
        <label>
          My SOLO level (self-assessed)
          <NativeSelect
            value={learner.written[`${id}-solo`] ?? ""}
            onChange={(e) => save(`${id}-solo`, e.target.value)}
          >
            <option value="">Choose a level</option>
            {soloLevels.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </NativeSelect>
        </label>
      </div>
      <p className="assessment-status" role="status">
        {submitted?.status === "submitted" && (
          <AppIcon glyph={IconCircleCheck} size="small" />
        )}
        {submitted?.status === "submitted"
          ? `Last submitted multiple-choice score: ${submitted.score}%.`
          : selected.length
            ? `Draft: ${selected.length} of ${questions.length} answered.`
            : "Unassessed."}
      </p>
      <div className="assessment-actions">
        <Button
          variant="primary"
          type="button"
          disabled={
            selected.length !== questions.length ||
            !written.trim() ||
            !learner.written[`${id}-solo`]
          }
          onClick={submit}
        >
          Submit checkpoint
        </Button>
        {submitted?.status === "submitted" && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => retake(lesson.id, id)}
          >
            Clear draft for retake
          </Button>
        )}
      </div>
      {submitted?.selfAssessment && (
        <details className="submitted-response">
          <summary>Last submitted reflection</summary>
          <p>SOLO self-assessment: {submitted.selfAssessment}</p>
          <p>{submitted.writtenResponse}</p>
        </details>
      )}

      <p className="small-note assessment-note">
        Multiple-choice answers are auto-scored. Your written response and SOLO
        level are self-assessed.
      </p>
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
        <Button
          variant="icon"
          type="button"
          aria-label="Previous diagram"
          onClick={() => setStep((step + steps.length - 1) % steps.length)}
        >
          <AppIcon glyph={IconArrowLeft} inline />
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label={playing ? "Pause diagram" : "Play diagram"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? (
            <AppIcon glyph={IconPlayerPause} />
          ) : (
            <AppIcon glyph={IconPlayerPlay} />
          )}
        </Button>
        <Button
          variant="icon"
          type="button"
          aria-label="Next diagram"
          onClick={() => setStep((step + 1) % steps.length)}
        >
          <AppIcon glyph={IconArrowRight} inline />
        </Button>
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
                  <Input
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
    <aside className="practice-callout practice-followup">
      <h3>{title}</h3>
      <p>{prompt}</p>
      <details>
        <summary>Peer review checklist</summary>
        <ol>
          {checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </details>
      <Button
        variant="secondary"
        type="button"
        onClick={() => open("forum", threadId)}
      >
        <AppIcon glyph={IconMessageCircle} /> Open discussion
      </Button>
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
    <aside className="practice-callout practice-followup">
      <h3>Week {week} reflection</h3>
      <p>{prompt}</p>
      <Button variant="secondary" type="button" onClick={() => open("journal")}>
        <AppIcon glyph={IconNotebook} /> Open journal
      </Button>
    </aside>
  );
}
export function VideoEmbed({
  src,
  poster,
  title,
  duration,
  transcriptFallback,
  captionTrack,
  captionLanguage,
  externalCaptionsVerified,
}: {
  src: string;
  poster: string;
  title: string;
  duration: string;
  transcriptFallback: string;
  captionTrack?: string;
  captionLanguage?: string;
  externalCaptionsVerified?: true;
}) {
  const [active, setActive] = useState(false);
  const local = /^\/(?!\/)[\w/.-]+\.mp4$/.test(src);
  const allowed = local
    ? Boolean(captionTrack && captionLanguage)
    : externalCaptionsVerified === true &&
      /^https:\/\/(www\.youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)[\w-]+$/.test(
        src,
      );
  return (
    <section className="video-block">
      <h3>
        {title} · {duration}
      </h3>
      {active && allowed ? (
        local ? (
          <video controls autoPlay src={src}>
            <track
              kind="captions"
              src={captionTrack}
              srcLang={captionLanguage}
              label="Captions"
              default
            />
          </video>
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
          {allowed && (
            <Button
              variant="primary"
              type="button"
              onClick={() => setActive(true)}
            >
              <AppIcon glyph={IconPlayerPlay} /> Load and play video
            </Button>
          )}
        </>
      )}
      <details open={!active}>
        <summary>Transcript</summary>
        <p>{transcriptFallback}</p>
      </details>
    </section>
  );
}
