"use client";

import IconDownload from "@tabler/icons-react/icons/IconDownload";
import IconPlayerPlay from "@tabler/icons-react/icons/IconPlayerPlay";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/fields";
import { AppIcon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { bingo, chant } from "@/lib/chemistry/study-activities";
import { downloadLocal } from "@/lib/storage/adapter";
import { mastery, useCourse, useLearner } from "@/lib/storage/store";
import { useLesson } from "./workspace";

export function WriteResponse({ id, prompt }: { id: string; prompt: string }) {
  const { lesson } = useLesson(),
    key = `${lesson.id}-${id}`;
  const value = useLearner().written[key] ?? "";
  const write = useCourse((state) => state.writing);
  return (
    <Label className="prediction">
      {prompt}
      <span className="small-note">
        Saved in this browser. Keep personal details out.
      </span>
      <Textarea
        rows={3}
        maxLength={1000}
        value={value}
        onChange={(event) => write(key, event.target.value)}
      />
    </Label>
  );
}
export function RhythmCard() {
  const [loaded, setLoaded] = useState(false);
  return (
    <section className="enjoyment">
      <h3>First-20 elements rhythm song</h3>
      <p>
        Say one name on each beat. At the end, say the last three names again in
        order.
      </p>
      <ol>
        {chant.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      {loaded ? (
        <audio
          autoPlay
          controls
          preload="none"
          src="/audio/first-twenty-chant.mp3"
          aria-label="First-20 elements rhythm chant"
        >
          <track
            kind="captions"
            src="/audio/first-twenty-chant.vtt"
            srcLang="en"
            label="English"
            default
          />
        </audio>
      ) : (
        <Button
          type="button"
          variant="secondary"
          onClick={() => setLoaded(true)}
        >
          <AppIcon glyph={IconPlayerPlay} size="small" /> Hear the chant
        </Button>
      )}
    </section>
  );
}
const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
export function PatternBingo() {
  const { lesson } = useLesson();
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const answers = useLearner().lessons[lesson.id]?.answers ?? {};
  const answer = useCourse((state) => state.answer);
  const solved = (i: number) => answers[`bingo-${i}`] === 1;
  const success = lines.some((line) => line.every(solved));
  const [clue, correct, ...wrong] = bingo[index];
  const options =
    index % 2 ? [wrong[0], correct, wrong[1]] : [correct, ...wrong];
  return (
    <section className="enjoyment">
      <h3>Periodic table scavenger bingo</h3>
      <p>Solve three spaces in a row, column, or diagonal.</p>
      <ToggleGroup
        type="single"
        role="radiogroup"
        aria-label="Bingo clues"
        className="bingo-grid"
        value={String(index)}
        onValueChange={(value) => {
          if (value === "") return;
          setIndex(Number(value));
          setFeedback("");
        }}
      >
        {bingo.map(([label], i) => (
          <ToggleGroupItem key={label} value={String(i)} asChild>
            <Button variant="secondary" data-solved={solved(i)}>
              {i + 1}. {label}
              {solved(i) ? " · solved" : ""}
            </Button>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <fieldset className="lab-choices">
        <legend>{clue}</legend>
        {options.map((value) => (
          <Button
            type="button"
            variant="secondary"
            key={value}
            onClick={() => {
              if (value === correct) {
                answer(lesson.id, `bingo-${index}`, 1);
                setFeedback(`${correct} fits this clue.`);
              } else
                setFeedback(
                  `${value} does not fit both clues. Check the chart and try again.`,
                );
            }}
          >
            {value}
          </Button>
        ))}
      </fieldset>
      <p role="status">
        {feedback} {success ? "Bingo: three solved in a line." : ""}
      </p>
    </section>
  );
}
const checkpoints = ["unit-1", "unit-2", "unit-3", "unit-4", "kcl-capstone"];
export function CompletionBadge() {
  const learner = useLearner(),
    count = checkpoints.filter(
      (id) => learner.assessments[id]?.status === "submitted",
    ).length;
  const score = mastery(learner);
  return (
    <section className="practice-callout">
      <h3>Course summary badge</h3>
      <p>
        {count} of 5 checkpoints submitted.{" "}
        {score === null
          ? "Submit a checkpoint to start your record."
          : `Weighted multiple-choice score: ${score}%.`}
      </p>
      <Button
        variant="secondary"
        type="button"
        disabled={count !== 5}
        onClick={() =>
          downloadLocal(
            "atoms-and-matter-completion.svg",
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 265"><title>Atoms and Matter course summary</title><rect width="600" height="265" rx="18" fill="#faf9f5"/><rect x="18" y="18" width="564" height="229" rx="12" fill="none" stroke="#0e6b6b" stroke-width="2"/><g fill="#172724" font-family="sans-serif"><text x="38" y="74" font-size="30" font-weight="700">Atoms &amp; Matter</text><text x="38" y="119" font-size="23">5 checkpoints submitted</text><text x="38" y="154" font-size="19">Weighted multiple-choice score: ${score}%</text><text x="38" y="203" font-size="15">Browser practice summary · written work self-assessed</text></g></svg>`,
            "image/svg+xml",
          )
        }
      >
        <AppIcon glyph={IconDownload} /> Download course badge
      </Button>
    </section>
  );
}
