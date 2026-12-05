"use client";

import IconArrowLeft from "@tabler/icons-react/icons/IconArrowLeft";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import IconRotate from "@tabler/icons-react/icons/IconRotate";
import { type ReactNode, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";

export function ModelSequence({
  title,
  frames,
}: {
  title: string;
  frames: { name: string; explanation: string; notation?: ReactNode }[];
}) {
  const id = useId();
  const [step, setStep] = useState(0);
  const frame = frames[step];
  const last = frames.length - 1;
  return (
    <figure className="model-sequence" aria-labelledby={id}>
      <figcaption id={id}>{title}</figcaption>
      <ol className="sequence-steps" aria-label="Model steps">
        {frames.map(({ name }, index) => (
          <li key={name}>
            <Button
              variant="bare"
              aria-current={index === step ? "step" : undefined}
              onClick={() => setStep(index)}
            >
              <span aria-hidden="true">{index + 1}</span> {name}
            </Button>
          </li>
        ))}
      </ol>
      <div className="sequence-body">
        {frames.map((item, index) => (
          <div
            className="sequence-frame"
            key={item.name}
            aria-hidden={step !== index}
          >
            <p>{item.explanation}</p>
            {item.notation}
          </div>
        ))}
      </div>
      <p className="sr-only" role="status">
        {frame.name}. {frame.explanation}
      </p>
      <div className="sequence-actions">
        <Button
          variant="secondary"
          aria-disabled={step === 0}
          onClick={() => setStep((current) => Math.max(0, current - 1))}
        >
          <AppIcon glyph={IconArrowLeft} /> Previous
        </Button>
        <Button
          variant="secondary"
          aria-disabled={step === last}
          onClick={() => setStep((current) => Math.min(last, current + 1))}
        >
          Next <AppIcon glyph={IconArrowRight} />
        </Button>
        <Button
          variant="ghost"
          onClick={() => setStep(0)}
          aria-label="Replay model sequence"
          aria-disabled={step === 0}
        >
          <AppIcon glyph={IconRotate} /> Replay
        </Button>
      </div>
    </figure>
  );
}
