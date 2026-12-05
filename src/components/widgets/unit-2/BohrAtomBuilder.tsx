"use client";

import IconAtom from "@tabler/icons-react/icons/IconAtom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  classroomIsotopes,
  elements,
  notation,
} from "@/lib/chemistry/first-twenty";
import { Choices, Counter, Lab } from "../controls";
import ShellDiagram from "./ShellDiagram";

const modes = ["Build atom", "Compare isotopes", "Mystery atom"] as const;
const targets = [
  { label: "Carbon-12", p: 6, n: 6 },
  { label: "Carbon-14", p: 6, n: 8 },
  { label: "Chlorine-35", p: 17, n: 18 },
  { label: "Chlorine-37", p: 17, n: 20 },
];
const mysteries = [
  {
    clue: "I have 12 protons, mass number 24 and no net charge.",
    p: 12,
    n: 12,
    e: 12,
  },
  { clue: "I am chlorine-37 with one extra electron.", p: 17, n: 20, e: 18 },
  {
    clue: "I have six protons and eight neutrons. My electrons match my protons.",
    p: 6,
    n: 8,
    e: 6,
  },
];
export default function BohrAtomBuilder() {
  const [mode, setMode] = useState<(typeof modes)[number]>("Build atom");
  const [p, setP] = useState(12),
    [n, setN] = useState(12),
    [e, setE] = useState(12);
  const [riddle, setRiddle] = useState(0),
    [result, setResult] = useState("");
  const atom = elements[p - 1],
    mass = p + n,
    charge = p - e,
    target = mysteries[riddle];
  const badge =
    classroomIsotopes[p]?.includes(mass) || atom.mass === mass
      ? "Reference nuclide"
      : "Count model · stability not predicted";
  function load(protons: number, neutrons: number) {
    setP(protons);
    setN(neutrons);
    setE(protons);
    setResult("");
  }
  return (
    <Lab title="Bohr-style atom builder" glyph={IconAtom}>
      <Choices
        label="Atom builder mode"
        values={modes}
        current={mode}
        onChange={(value) => {
          setMode(value);
          setResult("");
        }}
      />
      {mode === "Compare isotopes" && (
        <div className="lab-examples">
          <p>Hold proton number fixed within each pair. What changes?</p>
          <div className="actions">
            {targets.map((item) => (
              <Button
                type="button"
                variant="secondary"
                key={item.label}
                onClick={() => load(item.p, item.n)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {mode === "Mystery atom" && (
        <div className="lab-examples">
          <p>{target.clue}</p>
          <div className="actions">
            <Button
              type="button"
              variant="primary"
              onClick={() =>
                setResult(
                  p === target.p && n === target.n && e === target.e
                    ? "Match. All three particle counts fit the clue."
                    : `Check Z first, then A − Z, then the charge. Your counts are ${p}, ${n}, ${e}.`,
                )
              }
            >
              Check mystery atom
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setRiddle((riddle + 1) % mysteries.length);
                setResult("");
              }}
            >
              Next riddle
            </Button>
          </div>
          {result && <p role="status">{result}</p>}
        </div>
      )}
      <div className="lab-grid">
        <div className="lab-work">
          <Counter label="protons" value={p} min={1} max={20} onChange={setP} />
          <Counter
            label="neutrons"
            value={n}
            min={0}
            max={32}
            onChange={setN}
          />
          <Counter
            label="electrons"
            value={e}
            min={0}
            max={20}
            onChange={setE}
          />
          <div className="lab-readout" aria-live="polite">
            <strong aria-hidden="true">
              <sup>{mass}</sup>
              <sub>{p}</sub>
              {atom.symbol}
              <sup>
                {charge === 0 ? "" : charge > 0 ? `${charge}+` : `${-charge}−`}
              </sup>
            </strong>
            <span>
              {atom.name}-{mass} · Z = {p} · A = {mass} · charge{" "}
              {charge > 0 ? "+" : ""}
              {charge}
            </span>
            <span>
              {charge === 0
                ? "Neutral"
                : charge > 0
                  ? "Positive ion"
                  : "Negative ion"}{" "}
              · {badge}
            </span>
          </div>
        </div>
        <div className="lab-visual">
          <ShellDiagram symbol={atom.symbol} electrons={e} />
          <p>Shell count: {notation(e)}</p>
        </div>
      </div>
      <p className="lab-note">
        Rings represent energy levels. Arbitrary particle counts in this model
        do not predict stable atoms.
      </p>
    </Lab>
  );
}
