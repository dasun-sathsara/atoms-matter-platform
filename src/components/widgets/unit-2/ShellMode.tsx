"use client";

import IconCirclesRelation from "@tabler/icons-react/icons/IconCirclesRelation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/fields";
import { elements, notation, shellCounts } from "@/lib/chemistry/first-twenty";
import { AnswerChoice, Choices, Lab } from "../controls";
import ShellDiagram from "./ShellDiagram";

const views = ["Ring model", "Comma notation"] as const;
export default function ShellMode() {
  const [z, setZ] = useState(19);
  const [view, setView] = useState<(typeof views)[number]>("Ring model");
  const element = elements[z - 1],
    counts = shellCounts(z);
  return (
    <Lab title="Atom builder · shell mode" glyph={IconCirclesRelation}>
      <div className="lab-examples actions">
        {[3, 8, 10, 11, 17, 20].map((id) => (
          <Button
            type="button"
            variant="secondary"
            aria-pressed={z === id}
            onClick={() => setZ(id)}
            key={id}
          >
            {elements[id - 1].symbol}
          </Button>
        ))}
      </div>
      <div className="lab-grid">
        <div className="lab-work">
          <label>
            Neutral atom{" "}
            <NativeSelect
              aria-label="Neutral atom"
              value={z}
              onChange={(event) => setZ(Number(event.target.value))}
            >
              {elements.map((item) => (
                <option key={item.z} value={item.z}>
                  {item.z} · {item.name}
                </option>
              ))}
            </NativeSelect>
          </label>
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
