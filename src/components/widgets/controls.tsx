"use client";

import type { TablerIcon } from "@tabler/icons-react";
import IconMinus from "@tabler/icons-react/icons/IconMinus";
import IconPlus from "@tabler/icons-react/icons/IconPlus";
import { type ReactNode, useId, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { RadioOptions } from "@/components/ui/radio-group";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
  className = "lab-choices lab-switcher",
  actions = false,
}: {
  label: string;
  values: readonly T[];
  current: T;
  onChange: (value: T) => void;
  className?: string;
  actions?: boolean;
}) {
  return (
    <ToggleGroup
      type="single"
      role="radiogroup"
      aria-label={label}
      className={className}
      value={current}
      onKeyDown={(event) => {
        const keys = [
          "ArrowRight",
          "ArrowLeft",
          "ArrowDown",
          "ArrowUp",
          "Home",
          "End",
        ];
        if (!keys.includes(event.key)) return;
        const buttons = [
          ...event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
        ];
        const focused = (event.target as HTMLElement).closest("button");
        const index = focused ? buttons.indexOf(focused) : -1;
        if (index < 0 || values.length < 2) return;
        event.preventDefault();
        let next = index;
        if (event.key === "ArrowRight" || event.key === "ArrowDown")
          next = (index + 1) % values.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
          next = (index - 1 + values.length) % values.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = values.length - 1;
        onChange(values[next]);
        buttons[next]?.focus();
      }}
      onValueChange={(next) => {
        const chosen = values.find((value) => value === (next || current));
        if (chosen) onChange(chosen);
      }}
    >
      {values.map((value) => (
        <ToggleGroupItem asChild value={value} key={value}>
          <Button variant={actions ? "bare" : "secondary"} type="button">
            {value}
          </Button>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function LabTabsList({
  label,
  values,
}: {
  label: string;
  values: readonly string[];
}) {
  return (
    <TabsList aria-label={label} className="lab-switcher">
      {values.map((value) => (
        <TabsTrigger key={value} value={value} asChild>
          <Button variant="secondary">{value}</Button>
        </TabsTrigger>
      ))}
    </TabsList>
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
      <RadioOptions
        label={label}
        name={id}
        options={options}
        selected={selected}
        onSelect={(index) => {
          setSelected(index);
          if (index === answer) onCorrect?.();
        }}
      />
      {selected !== null && (
        <Alert className={selected === answer ? "correct" : undefined}>
          {feedback[selected]}
        </Alert>
      )}
    </fieldset>
  );
}
