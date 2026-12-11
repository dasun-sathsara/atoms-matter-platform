"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BranchComparisonProps } from "@/lib/lesson-blocks";
import { Diagram } from "./interactive";

type Branch = BranchComparisonProps["branches"][number];
type TraceStep = Branch["trace"][number];
type Frame = Extract<TraceStep, { image: string }>;
type Mark = Extract<TraceStep, { x: number }>;

function Plate({
  plate,
  mark,
}: {
  plate: BranchComparisonProps["baseline"];
  mark?: Mark;
}) {
  return (
    <>
      <h4>{plate.heading}</h4>
      <figure
        className={
          plate.image.includes("/lesson-concepts/") ? "branch-photo" : undefined
        }
      >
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

function StatePlate({ frame }: { frame: Frame }) {
  return (
    <figure
      className={
        frame.image.includes("/lesson-concepts/")
          ? "branch-state branch-photo"
          : "branch-state"
      }
    >
      <Diagram src={frame.image} alt={frame.alt} />
      <figcaption>
        <strong>{frame.phase}.</strong> {frame.text}
      </figcaption>
    </figure>
  );
}

function BranchTrace({
  branch,
  step,
  setStep,
}: {
  branch: Branch;
  step: number | null;
  setStep: (step: number | null) => void;
}) {
  const forward = useRef<HTMLButtonElement>(null);
  const steps = branch.trace;
  const hasFrames = "image" in steps[0];
  const firstStep = hasFrames ? 0 : -1;
  const activeStep = step ?? firstStep;
  const current = steps[Math.max(0, activeStep)];
  const done = activeStep === steps.length - 1;
  return (
    <>
      {"image" in current ? (
        <>
          <h4>{branch.heading}</h4>
          <StatePlate frame={current} />
        </>
      ) : (
        <>
          <Plate plate={branch} mark={activeStep >= 0 ? current : undefined} />
          <ol className="branch-trace">
            {steps.map(({ text }, index) => (
              <li
                key={text}
                aria-current={index === activeStep ? "step" : undefined}
              >
                {text}
              </li>
            ))}
          </ol>
        </>
      )}
      <div className="actions branch-trace-controls">
        <Button
          ref={forward}
          aria-disabled={done || undefined}
          onClick={() => {
            if (!done) setStep(activeStep + 1);
          }}
        >
          {activeStep < 0 ? "Trace this branch" : "Next step"}
        </Button>
        <Button
          variant="ghost"
          disabled={activeStep === firstStep}
          onClick={() => {
            forward.current?.focus({ preventScroll: true });
            setStep(null);
          }}
        >
          Rewind trace
        </Button>
        {hasFrames && (
          <span className="small-note" aria-hidden="true">
            {activeStep + 1} / {steps.length}
          </span>
        )}
        <span className="sr-only" role="status">
          {activeStep >= 0 &&
            `Step ${activeStep + 1} of ${steps.length}. ${current.text}`}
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
  const [selected, setSelected] = useState(branches[0].id);
  const [step, setStep] = useState<number | null>(null);
  const region = useRef<HTMLElement>(null);
  const focused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function observeFocus(event: FocusEvent) {
      const target = event.target;
      focused.current =
        target instanceof HTMLElement && region.current?.contains(target)
          ? target
          : null;
    }
    document.addEventListener("focusin", observeFocus);
    return () => document.removeEventListener("focusin", observeFocus);
  }, []);

  useLayoutEffect(() => {
    if (
      !focused.current ||
      focused.current.isConnected ||
      document.activeElement !== document.body
    )
      return;
    const replacement = staticMode
      ? "[data-selected-branch]"
      : '[role="tab"][aria-selected="true"]';
    region.current?.querySelector<HTMLElement>(replacement)?.focus();
  }, [staticMode]);

  return (
    <section ref={region} className="branch-comparison" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <div className="branch-baseline">
        <Plate plate={baseline} />
      </div>
      <p className="branch-instruction">{instruction}</p>
      {staticMode ? (
        <div className="branch-still">
          {branches.map((branch) => (
            <section key={branch.id} className="branch-result">
              <h4
                className="branch-choice"
                tabIndex={-1}
                data-selected-branch={branch.id === selected || undefined}
              >
                {branch.label}
              </h4>
              {"image" in branch.trace[0] ? (
                <>
                  <h4>{branch.heading}</h4>
                  {branch.trace.map((state) =>
                    "image" in state ? (
                      <StatePlate frame={state} key={state.image} />
                    ) : null,
                  )}
                </>
              ) : (
                <>
                  <Plate plate={branch} />
                  <ol className="branch-trace">
                    {branch.trace.map(({ text }) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ol>
                </>
              )}
            </section>
          ))}
        </div>
      ) : (
        <Tabs
          value={selected}
          onValueChange={(next) => {
            setSelected(next);
            setStep(null);
          }}
          activationMode="manual"
        >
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
              <BranchTrace branch={branch} step={step} setStep={setStep} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  );
}
