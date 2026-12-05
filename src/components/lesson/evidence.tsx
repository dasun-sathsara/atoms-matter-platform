"use client";

import { useStaticMode } from "@/components/shell/preferences";
import { Disclosure } from "@/components/ui/collapsible";
import { Textarea } from "@/components/ui/fields";
import { Label } from "@/components/ui/label";
import {
  airTemperature,
  markerDiameter,
  particleCount,
} from "@/lib/particle-model";
import { useCourse, useLearner } from "@/lib/storage/store";
import { Diagram } from "./interactive";

function initialIdea(prediction?: string, selected?: number) {
  return (
    prediction ||
    (selected === undefined
      ? "No explanation saved."
      : [
          "The particles get smaller.",
          "The arrangement changes.",
          "Some particles disappear.",
        ][selected])
  );
}
const air = (volume: number) =>
  `${volume}% volume · ${airTemperature} °C · ${particleCount} particles · ${markerDiameter} px markers`;
export function PracticeEvidence() {
  const { lessons, written } = useLearner();
  const save = useCourse((state) => state.writing);
  const staticMode = useStaticMode();
  const before = written["lesson-1-1-air-before"];
  const after = written["lesson-1-1-air-after"];
  const baseline = lessons["lesson-1-1"];
  return (
    <section className="evidence-panel">
      <h3>Compare the chamber readings</h3>
      {baseline?.prediction?.trim() && (
        <blockquote>
          <strong>Your saved explanation</strong>
          <p>{baseline.prediction}</p>
        </blockquote>
      )}
      <figure>
        <Diagram
          src="/images/syringe-evidence.svg"
          alt="Two chambers on the same scale. Air takes up half as much room after the plunger is pressed. The same 36 equal-sized marks appear in each chamber."
        />
        <figcaption>
          One sealed sample before and after pressing the plunger.
        </figcaption>
      </figure>
      <dl className="observation-grid">
        <div>
          <dt>Before pressing</dt>
          <dd>{before ?? air(100)}</dd>
        </div>
        <div>
          <dt>After pressing</dt>
          <dd>{after ?? air(50)}</dd>
        </div>
      </dl>
      {!staticMode && (!before || !after) && (
        <p>
          Missing readings use the diagram values. Use{" "}
          <strong>Record observation</strong> in the air experiment to save your
          own.
        </p>
      )}
      <Label htmlFor="syringe-explanation">
        What changed between the two readings? Use the evidence above.
      </Label>
      <p className="small-note">
        Saved in this browser. Keep personal details out of your response.
      </p>
      <Textarea
        id="syringe-explanation"
        rows={3}
        maxLength={1000}
        value={written["lesson-1-1-revised"] ?? ""}
        onChange={(event) => save("lesson-1-1-revised", event.target.value)}
      />
    </section>
  );
}
export function TransferCheck() {
  const learner = useLearner();
  const write = useCourse((state) => state.writing);
  const answer = learner.written["lesson-1-2-transfer"];
  const baseline = learner.lessons["lesson-1-1"];
  return (
    <section className="evidence-panel">
      <h3>Recall · air inside a football</h3>
      <Label htmlFor="transfer-air">
        A sealed football is pressed against the floor. What changes inside it?
        Explain using particles and the space between them.
      </Label>
      <p className="small-note">
        Saved in this browser. Keep personal details out of your response.
      </p>
      <Textarea
        id="transfer-air"
        rows={3}
        maxLength={1000}
        value={answer ?? ""}
        onChange={(event) => write("lesson-1-2-transfer", event.target.value)}
      />
      {answer?.trim() && (
        <Disclosure label="Compare with the syringe">
          <p>
            Your first idea:{" "}
            {initialIdea(baseline?.prediction, baseline?.answers["gas-shrink"])}
          </p>
          <p>
            The same air particles take up less space. The gaps shrink while the
            count and particle size stay the same.
          </p>
        </Disclosure>
      )}
    </section>
  );
}
