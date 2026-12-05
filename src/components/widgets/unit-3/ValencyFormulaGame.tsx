"use client";

import IconMathSymbols from "@tabler/icons-react/icons/IconMathSymbols";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AnswerChoice, Choices, Counter, Lab } from "../controls";

const names = [
  "Magnesium + chlorine",
  "Aluminium + oxygen",
  "Carbon + hydrogen",
] as const;
const pairs = [
  {
    a: "Mg",
    b: "Cl",
    v: 2,
    w: 1,
    x: 1,
    y: 2,
    symbol: "MgCl₂",
    meaning: "One Mg²⁺ for every two Cl⁻ in the lattice.",
    ionic: true,
  },
  {
    a: "Al",
    b: "O",
    v: 3,
    w: 2,
    x: 2,
    y: 3,
    symbol: "Al₂O₃",
    meaning: "Two Al³⁺ for every three O²⁻ in the lattice.",
    ionic: true,
  },
  {
    a: "C",
    b: "H",
    v: 4,
    w: 1,
    x: 1,
    y: 4,
    symbol: "CH₄",
    meaning: "One carbon makes four shared pairs with four hydrogens.",
    ionic: false,
  },
] as const;
export default function ValencyFormulaGame() {
  const [name, setName] = useState<(typeof names)[number]>(names[0]);
  const [x, setX] = useState(1),
    [y, setY] = useState(1),
    [checked, setChecked] = useState(false),
    [accepted, setAccepted] = useState(false);
  const pair = pairs[names.indexOf(name)];
  const balanced = x * pair.v === y * pair.w,
    simplest = x === pair.x && y === pair.y;
  function reset() {
    setChecked(false);
    setAccepted(false);
  }
  return (
    <Lab title="Valency formula builder" glyph={IconMathSymbols}>
      <Choices
        label="Element pair"
        values={names}
        current={name}
        onChange={(value) => {
          setName(value);
          setX(1);
          setY(1);
          reset();
        }}
      />
      <div className="lab-grid">
        <div className="lab-work">
          <Counter
            label={`${pair.a} tiles`}
            min={1}
            max={8}
            value={x}
            onChange={(value) => {
              setX(value);
              reset();
            }}
          />
          <Counter
            label={`${pair.b} tiles`}
            min={1}
            max={8}
            value={y}
            onChange={(value) => {
              setY(value);
              reset();
            }}
          />
          <Button
            type="button"
            variant="primary"
            onClick={() => setChecked(true)}
          >
            Check valency balance
          </Button>
        </div>
        <div
          className="lab-visual formula-tiles"
          role="img"
          aria-label={`${x * pair.v} ${pair.a} valency slots and ${y * pair.w} ${pair.b} valency slots`}
        >
          {(
            [
              [pair.a, pair.v, x],
              [pair.b, pair.w, y],
            ] as const
          ).map(([symbol, slots, count]) => (
            <div key={symbol}>
              {[
                "first",
                "second",
                "third",
                "fourth",
                "fifth",
                "sixth",
                "seventh",
                "eighth",
              ]
                .slice(0, count)
                .map((position) => (
                  <span key={position}>
                    {symbol}
                    <small aria-hidden="true">{"○".repeat(slots)}</small>
                  </span>
                ))}
            </div>
          ))}
          <p aria-live="polite">
            {x * pair.v} {pair.a} slots · {y * pair.w} {pair.b} slots
          </p>
        </div>
      </div>
      {checked && (!balanced || !simplest) && (
        <Alert>
          {!balanced
            ? "Balance the total slots on both sides."
            : "The slots match. Reduce to the smallest whole-number counts."}
        </Alert>
      )}
      {checked && simplest && (
        <AnswerChoice
          key={name}
          label="Which particle explanation supports this formula?"
          options={[
            pair.meaning,
            "The subscripts count electrons in the outer shell.",
            "One tile always represents one whole molecule.",
          ]}
          answer={0}
          feedback={[
            "Accepted. The numbers describe particles in the ratio shown.",
            "Valency helps choose the ratio. A formula subscript counts atoms or ions.",
            pair.ionic
              ? "An ionic solid is a repeating lattice. A tile stands for an ion in the ratio."
              : "Each tile is an atom. The assembled group represents a molecule.",
          ]}
          onCorrect={() => setAccepted(true)}
        />
      )}
      {accepted && (
        <div className="lab-readout" role="status">
          <strong>{pair.symbol}</strong>
          <span>{pair.meaning}</span>
        </div>
      )}
    </Lab>
  );
}
