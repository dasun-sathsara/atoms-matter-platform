"use client";

import IconCirclesRelation from "@tabler/icons-react/icons/IconCirclesRelation";
import { useState } from "react";
import { SelectField } from "@/components/ui/select-field";
import { elements, notation, shellCounts } from "@/lib/chemistry/first-twenty";
import { AnswerChoice, Choices, Lab } from "../controls";
import ShellDiagram from "./ShellDiagram";

const examples = [3, 8, 10, 11, 17, 20].map((z) => elements[z - 1].symbol);
const views = ["Ring model", "Comma notation"] as const;
export default function ShellMode() {
  const [z, setZ] = useState(19);
  const [view, setView] = useState<(typeof views)[number]>("Ring model");
  const element = elements[z - 1],
    counts = shellCounts(z);
  return (
    <Lab title="Atom builder · shell mode" glyph={IconCirclesRelation}>
      <Choices
        label="Example atoms"
        values={examples}
        current={element.symbol}
        onChange={(symbol) => {
          const next = elements.find((item) => item.symbol === symbol);
          if (next) setZ(next.z);
        }}
        className="lab-examples actions"
      />
      <div className="lab-grid">
        <div className="lab-work">
          <SelectField
            label="Neutral atom"
            value={String(z)}
            onValueChange={(value) => setZ(Number(value))}
            options={elements.map(({ z, name }) => ({
              value: String(z),
              label: `${z} · ${name}`,
            }))}
          />
          <Choices
            label="Shell view"
            values={views}
            current={view}
            onChange={setView}
          />
          <div className="lab-readout" aria-live="polite">
            <strong>
              {element.name} · {element.symbol}
            </strong>
            <span>Shell notation {notation(z)}</span>
            <span>
              {counts.length} occupied shells · {counts.at(-1)} outer electrons
            </span>
          </div>
          <p className="lab-note">
            Rings mark energy levels. Potassium starts the fourth shell after
            the pattern 2, 8, 8.
          </p>
        </div>
        <div className="lab-visual">
          {view === "Ring model" ? (
            <ShellDiagram symbol={element.symbol} electrons={z} />
          ) : (
            <ol className="shell-counts">
              {counts.map((count, index) => (
                <li key={"KLMN"[index]}>
                  <span>{"KLMN"[index]}</span>
                  <strong>{count}</strong>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
      <AnswerChoice
        key={z}
        label={`What does the final number describe for ${element.name.toLowerCase()}?`}
        options={[
          "The number of occupied shells",
          "Electrons in the outermost occupied shell",
          "Neutrons in the nucleus",
        ]}
        answer={1}
        feedback={[
          "Count entries to find occupied shells.",
          `The final entry is ${counts.at(-1)}. It counts outer-shell electrons.`,
          "The notation shows only electrons.",
        ]}
      />
    </Lab>
  );
}
