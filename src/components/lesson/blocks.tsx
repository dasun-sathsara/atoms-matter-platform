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
import { Disclosure } from "@/components/ui/collapsible";
import { Textarea } from "@/components/ui/fields";
import { AppIcon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { RadioOptions } from "@/components/ui/radio-group";
import { SelectField } from "@/components/ui/select-field";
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
    <Label className="prediction">
      {prompt}
      <Textarea
        rows={3}
        value={value}
        maxLength={1000}
        onChange={(event) =>
          save(lesson.id, { prediction: event.target.value })
        }
      />
    </Label>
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
      <RadioOptions
        label={question}
        name={id}
        options={options}
        selected={saved}
        locked={saved !== undefined}
        onSelect={(index) => {
          if (saved === undefined) answer(lesson.id, id, index);
        }}
      />
      {saved !== undefined && <Alert>{revealNote}</Alert>}
    </fieldset>
  );
}
export function FormativeCheck({
  id,
  questions,
  onAttempt,
  insideMastery = false,
  locked = false,
}: {
  id: string;
  questions: QuizQuestion[];
  onAttempt?: () => void;
  insideMastery?: boolean;
  locked?: boolean;
}) {
  const { lesson } = useLesson();
  const saved = useLearner().lessons[lesson.id]?.answers ?? {};
  const answer = useCourse((state) => state.answer);
  return (
    <section className="formative">
      {!insideMastery && (
        <h3>
          {id.endsWith("-topics")
            ? "Check the wider ideas"
            : "Check your explanation"}
        </h3>
      )}
      {questions.map((question, index) => {
        const key = `${id}-${question.id}`;
        const selected = saved[key];
        const feedback = question.options[selected];
        return (
          <fieldset key={question.id} className="question">
            <legend>
              <span className="q-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{question.question}</span>
            </legend>
            <RadioOptions
              label={question.question}
              name={key}
              options={question.options.map((option) => option.label)}
              selected={selected}
              locked={locked}
              onSelect={(index) => {
                if (locked) return;
                answer(lesson.id, key, index);
                onAttempt?.();
              }}
            />
            {feedback && (
              <Alert className={feedback.correct ? "correct" : "incorrect"}>
                <span className="sr-only">
                  {feedback.correct ? "Correct. " : "Incorrect. "}
                </span>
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
  const isSubmitted = submitted?.status === "submitted";
  function submit() {
    if (isSubmitted) return;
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
        locked={isSubmitted}
        questions={questions}
        onAttempt={() => {
          if (!submitted && !isSubmitted)
            assess(id, { status: "provisional", score: 0, evidence: {} });
        }}
      />
      <div className="assessment-reflection">
        <h4>Written response</h4>
        <Label>
          {writtenPrompt}
          <Textarea
            rows={5}
            maxLength={4000}
            readOnly={isSubmitted}
            value={written}
            onChange={(e) => save(id, e.target.value)}
          />
        </Label>
        <Disclosure className="solo-examples" label="SOLO rubric and examples">
          <dl>
            {soloLevels.map((level, i) => (
              <div key={level}>
                <dt>{level}</dt>
                <dd>{soloRubric[i]}</dd>
                <dd>{examples[i]}</dd>
              </div>
            ))}
          </dl>
        </Disclosure>
        <SelectField
          label="My SOLO level (self-assessed)"
          placeholder="Choose a level"
          disabled={isSubmitted}
          value={learner.written[`${id}-solo`] ?? ""}
          onValueChange={(value) =>
            save(`${id}-solo`, value === "unset" ? "" : value)
          }
          options={[
            { value: "unset", label: "Clear level" },
            ...soloLevels.map((label) => ({ label, value: label })),
          ]}
        />
      </div>
      <div className="assessment-footer">
        <p className="assessment-status" role="status">
          {submitted?.status === "submitted" && (
            <AppIcon glyph={IconCircleCheck} size="small" />
          )}
          {submitted?.status === "submitted"
            ? `Last submitted multiple-choice score: ${submitted.score}%.`
            : selected.length
              ? `Draft: ${selected.length} of ${questions.length} answered.`
              : "Not yet submitted"}
        </p>
        <div className="assessment-actions">
          <Button
            variant="primary"
            type="button"
            disabled={
              isSubmitted ||
              selected.length !== questions.length ||
              !written.trim() ||
              !learner.written[`${id}-solo`]
            }
            onClick={submit}
          >
            Submit checkpoint
          </Button>
          {isSubmitted && (
            <>
              <p className="small-note">
                Submitted answers are locked. Starting a retake clears this
                checkpoint to a draft and removes its submitted score until you
                submit again. Other lessons keep their scores.
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => retake(lesson.id, id)}
              >
                Retake this checkpoint
              </Button>
            </>
          )}
        </div>
      </div>
      {submitted?.selfAssessment && (
        <Disclosure
          className="submitted-response"
          label="Last submitted reflection"
        >
          <p>SOLO self-assessment: {submitted.selfAssessment}</p>
          <p>{submitted.writtenResponse}</p>
        </Disclosure>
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
      <figcaption aria-live={playing ? "off" : "polite"}>
        {steps[step].caption}
      </figcaption>
      <div className="actions">
        <Button
          variant="icon"
          type="button"
          aria-label="Previous diagram"
          onClick={() => {
            setPlaying(false);
            setStep((value) => (value + steps.length - 1) % steps.length);
          }}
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
          onClick={() => {
            setPlaying(false);
            setStep((value) => (value + 1) % steps.length);
          }}
        >
          <AppIcon glyph={IconArrowRight} inline />
        </Button>
        <span className="small-note">
          Step {step + 1} of {steps.length}
        </span>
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
            <Disclosure key={item.question} label={item.question}>
              <p>{item.note}</p>
            </Disclosure>
          );
        return (
          <fieldset className="question" key={item.question}>
            <legend>{item.question}</legend>
            <RadioOptions
              label={item.question}
              name={key}
              options={item.options}
              selected={answers?.[key]}
              onSelect={(index) => answer(lesson.id, key, index)}
            />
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
      <Disclosure label="Peer review checklist">
        <ol>
          {checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </Disclosure>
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
  const [transcriptOpen, setTranscriptOpen] = useState(true);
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
              onClick={() => {
                setActive(true);
                setTranscriptOpen(false);
              }}
            >
              <AppIcon glyph={IconPlayerPlay} /> Load and play video
            </Button>
          )}
        </>
      )}
      <Disclosure
        label="Transcript"
        open={transcriptOpen}
        onOpenChange={setTranscriptOpen}
      >
        <p>{transcriptFallback}</p>
      </Disclosure>
    </section>
  );
}
