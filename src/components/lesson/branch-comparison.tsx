"use client";

import { useId, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BranchComparisonProps } from "@/lib/lesson-blocks";
import { Diagram } from "./interactive";

type Branch = BranchComparisonProps["branches"][number];
type TraceStep = Branch["trace"][number];

function Plate({
  plate,
  mark,
}: {
  plate: BranchComparisonProps["baseline"];
  mark?: TraceStep;
}) {
  return (
    <>
      <h4>{plate.heading}</h4>
      <figure>
        <div className="branch-plate-image">
          <Diagram src={plate.image} alt={plate.alt} />
          {mark && (
            <span
              className="branch-plate-mark"
              aria-hidden="true"
              style={{ left: `${mark.x}%`, top: `${mark.y}%` }}
            />
          )}
        </div>
        <figcaption>{plate.caption}</figcaption>
      </figure>
    </>
  );
}

function BranchTrace({ branch }: { branch: Branch }) {
  const [step, setStep] = useState(-1);
  const steps = branch.trace;
  return (
    <>
      <Plate plate={branch} mark={steps[step]} />
      <ol className="branch-trace">
        {steps.map(({ text }, index) => (
          <li key={text} aria-current={index === step ? "step" : undefined}>
            {text}
          </li>
        ))}
      </ol>
      <div className="actions branch-trace-controls">
        <Button onClick={() => setStep((step + 1) % steps.length)}>
          {step < 0
            ? "Trace this branch"
            : step === steps.length - 1
              ? "Trace again"
              : "Next step"}
        </Button>
        <Button variant="ghost" disabled={step < 0} onClick={() => setStep(-1)}>
          Rewind trace
        </Button>
        <span className="sr-only" role="status">
          {step < 0
            ? ""
            : `Step ${step + 1} of ${steps.length}. ${steps[step].text}`}
        </span>
      </div>
    </>
  );
}

export function BranchComparison({
  title,
  instruction,
  baseline,
  branches,
}: BranchComparisonProps) {
  const id = useId();
  const staticMode = useStaticMode();
  return (
    <section className="branch-comparison" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <div className="branch-baseline">
        <Plate plate={baseline} />
      </div>
      <p className="branch-instruction">{instruction}</p>
      {staticMode ? (
        <div className="branch-still">
          {branches.map((branch) => (
            <section key={branch.id} className="branch-result">
              <h4 className="branch-choice">{branch.label}</h4>
              <Plate plate={branch} />
              <ol className="branch-trace">
                {branch.trace.map(({ text }) => (
                  <li key={text}>{text}</li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      ) : (
        <Tabs defaultValue={branches[0].id} activationMode="manual">
          <TabsList className="lab-switcher" aria-label={title}>
            {branches.map((branch) => (
              <TabsTrigger asChild key={branch.id} value={branch.id}>
                <Button>{branch.label}</Button>
              </TabsTrigger>
            ))}
          </TabsList>
          {branches.map((branch) => (
            <TabsContent
              key={branch.id}
              value={branch.id}
              className="branch-result"
            >
              <BranchTrace branch={branch} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  );
}
