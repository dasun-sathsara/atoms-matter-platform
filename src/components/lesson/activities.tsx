"use client";

import IconArrowDown from "@tabler/icons-react/icons/IconArrowDown";
import IconArrowUp from "@tabler/icons-react/icons/IconArrowUp";
import IconRefresh from "@tabler/icons-react/icons/IconRefresh";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";

type SortItem = { label: string; group: string; feedback: string };

export function SortActivity({
  bloom,
  title,
  instruction,
  groups,
  items,
}: {
  id: string;
  bloom: string;
  title: string;
  instruction: string;
  groups: string[];
  items: SortItem[];
}) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const heading = useId();
  const answered = Object.keys(choices).length;
  const right = items.filter((item) => choices[item.label] === item.group);
  return (
    <section className="activity" aria-labelledby={heading}>
      <header className="act-activity-head">
        <span className="act-activity-kicker">Sort it · {bloom}</span>
        <h3 id={heading}>{title}</h3>
        <p>{instruction}</p>
      </header>
      <ol className="act-sort-items">
        {items.map((item) => {
          const choice = choices[item.label];
          const state =
            choice === undefined
              ? ""
              : choice === item.group
                ? "correct"
                : "incorrect";
          return (
            <li key={item.label} className="act-sort-item" data-result={state}>
              <span className="act-sort-label">{item.label}</span>
              {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would break the row layout; the group role names the choices. */}
              <div
                className="act-sort-choices"
                role="group"
                aria-label={`Group for ${item.label}`}
              >
                {groups.map((group) => (
                  <button
                    key={group}
                    type="button"
                    className="act-sort-choice"
                    aria-pressed={choice === group}
                    onClick={() =>
                      setChoices((value) => ({ ...value, [item.label]: group }))
                    }
                  >
                    {group}
                  </button>
                ))}
              </div>
              {state && (
                <p className="act-sort-feedback" role="status">
                  <strong>
                    {state === "correct" ? "Correct." : `Not quite.`}
                  </strong>{" "}
                  {state === "correct"
                    ? item.feedback
                    : `Try again. Hint: ${item.feedback}`}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <footer className="act-activity-foot">
        <p aria-live="polite">
          {answered === 0
            ? `${items.length} items to sort.`
            : `${right.length} of ${items.length} sorted correctly.`}
        </p>
        {answered > 0 && (
          <Button variant="ghost" onClick={() => setChoices({})}>
            <AppIcon glyph={IconRefresh} size="small" /> Start again
          </Button>
        )}
      </footer>
    </section>
  );
}

/** A fixed, id-seeded shuffle so server and client render the same start. */
function scramble(steps: string[], seed: string) {
  let state = [...seed].reduce(
    (sum, char) => (Math.imul(sum, 31) + char.charCodeAt(0)) >>> 0,
    7,
  );
  const order = steps.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    const j = state % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((value, index) => value === index)) order.reverse();
  return order;
}

export function OrderActivity({
  id,
  bloom,
  title,
  instruction,
  explanation,
  steps,
}: {
  id: string;
  bloom: string;
  title: string;
  instruction: string;
  explanation: string;
  steps: string[];
}) {
  const [order, setOrder] = useState(() => scramble(steps, id));
  const [checked, setChecked] = useState(false);
  const heading = useId();
  const placed = order.filter((step, index) => step === index).length;
  const move = (from: number, to: number) => {
    setChecked(false);
    setOrder((value) => {
      const next = [...value];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  };
  return (
    <section className="activity" aria-labelledby={heading}>
      <header className="act-activity-head">
        <span className="act-activity-kicker">Put in order · {bloom}</span>
        <h3 id={heading}>{title}</h3>
        <p>{instruction}</p>
      </header>
      <ol className="act-order-steps">
        {order.map((step, index) => (
          <li
            key={steps[step]}
            className="act-order-step"
            data-result={
              checked ? (step === index ? "correct" : "incorrect") : ""
            }
          >
            <span className="act-order-number" aria-hidden="true">
              {index + 1}
            </span>
            <span className="act-order-text">{steps[step]}</span>
            <span className="act-order-moves">
              <Button
                variant="icon"
                aria-label={`Move “${steps[step]}” up`}
                disabled={index === 0}
                onClick={() => move(index, index - 1)}
              >
                <AppIcon glyph={IconArrowUp} size="small" />
              </Button>
              <Button
                variant="icon"
                aria-label={`Move “${steps[step]}” down`}
                disabled={index === order.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <AppIcon glyph={IconArrowDown} size="small" />
              </Button>
            </span>
          </li>
        ))}
      </ol>
      <footer className="act-activity-foot">
        <p aria-live="polite">
          {checked
            ? placed === steps.length
              ? `All steps are in the right order. ${explanation}`
              : `${placed} of ${steps.length} steps are in the right place. Move the others and check again.`
            : "Use the arrows, then check your order."}
        </p>
        <Button variant="secondary" onClick={() => setChecked(true)}>
          Check order
        </Button>
      </footer>
    </section>
  );
}
