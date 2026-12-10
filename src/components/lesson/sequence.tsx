"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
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
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const frame = frames[step];
  function onStepKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const last = frames.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = Math.min(index + 1, last);
    else if (event.key === "ArrowLeft") next = Math.max(index - 1, 0);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    setStep(next);
    stepRefs.current[next]?.focus();
  }
  return (
    <figure className="model-sequence" aria-labelledby={id}>
      <figcaption id={id}>{title}</figcaption>
      <ol className="sequence-steps" aria-label="Model steps">
        {frames.map(({ name }, index) => (
          <li key={name}>
            <Button
              ref={(element) => {
                stepRefs.current[index] = element;
              }}
              variant="bare"
              aria-current={index === step ? "step" : undefined}
              onClick={() => setStep(index)}
              onKeyDown={(event) => onStepKeyDown(event, index)}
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
