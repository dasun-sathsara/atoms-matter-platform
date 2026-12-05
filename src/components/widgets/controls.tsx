"use client";

import type { TablerIcon } from "@tabler/icons-react";
import IconMinus from "@tabler/icons-react/icons/IconMinus";
import IconPlus from "@tabler/icons-react/icons/IconPlus";
import { type ReactNode, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import { AppIcon } from "@/components/ui/icon";
export function Lab({
  title,
  glyph,
  children,
}: {
  title: string;
  glyph: TablerIcon;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section className="course-lab" aria-labelledby={id}>
      <header>
        <span className="lab-heading-icon">
          <AppIcon glyph={glyph} size="feature" />
        </span>
        <h3 id={id}>{title}</h3>
      </header>
      {children}
    </section>
  );
}
export function Choices<T extends string>({
  label,
  values,
  current,
  onChange,
}: {
  label: string;
  values: readonly T[];
  current: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="lab-choices lab-switcher">
      <legend className="sr-only">{label}</legend>
      {values.map((value) => (
        <Button
          variant="secondary"
          type="button"
          aria-pressed={value === current}
          key={value}
          onClick={() => onChange(value)}
        >
          {value}
        </Button>
      ))}
    </fieldset>
  );
}
export function Counter({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (number: number) => void;
}) {
  return (
    <div className="lab-counter">
      <span>{label}</span>
      <Button
        variant="icon"
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <AppIcon glyph={IconMinus} size="small" />
      </Button>
      <output aria-label={label}>{value}</output>
      <Button
        variant="icon"
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <AppIcon glyph={IconPlus} size="small" />
      </Button>
    </div>
  );
}
export function AnswerChoice({
  label,
  options,
  answer,
  feedback,
  onCorrect,
}: {
  label: string;
  options: readonly string[];
  answer: number;
  feedback: readonly string[];
  onCorrect?: () => void;
}) {
  const id = useId();
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <fieldset className="question">
      <legend>{label}</legend>
      <div className="question-options">
        {options.map((option, index) => (
          <label key={option}>
            <Input
              type="radio"
              name={id}
              checked={selected === index}
              onChange={() => {
                setSelected(index);
                if (index === answer) onCorrect?.();
              }}
            />
            {option}
          </label>
        ))}
      </div>
      {selected !== null && (
        <p
          role="status"
          className={selected === answer ? "notice correct" : "notice"}
        >
          {feedback[selected]}
        </p>
      )}
    </fieldset>
  );
}
