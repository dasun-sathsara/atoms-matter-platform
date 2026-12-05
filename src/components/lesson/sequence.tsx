"use client";

import { type ReactNode, useId, useState } from "react";
import { Button } from "@/components/ui/button";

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
    </figure>
  );
}
