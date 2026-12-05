"use client";

import IconFilter from "@tabler/icons-react/icons/IconFilter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/fields";
import { useCourse, useLearner } from "@/lib/storage/store";
import { Choices, Lab } from "../controls";

const categories = [
  "Element",
  "Compound",
  "Uniform mixture",
  "Non-uniform mixture",
] as const;
const reasons = [
  "One type of atom, even if atoms come in pairs",
  "A fixed type and ratio of chemically joined atoms",
  "Several substances evenly mixed in this sample",
  "Different substances or regions can be distinguished",
] as const;
const cards = [
  ["Copper wire", "Shiny reddish solid", 0, ["Cu"]],
  ["Oxygen gas", "Clear gas in a sealed sample", 0, ["O–O"]],
  ["Pure water", "Clear liquid", 1, ["H–O–H"]],
  ["Carbon dioxide", "Clear gas", 1, ["O–C–O"]],
  [
    "Salt solution",
    "Clear solution after all salt dissolves",
    2,
    ["H₂O", "Na⁺", "Cl⁻"],
  ],
  ["Dry air", "Clear mixture of gases", 2, ["N–N", "O–O", "Ar"]],
  ["Sand and water", "Grains settle beneath the water", 3, ["Water", "Sand"]],
  [
    "Iron and sulfur",
    "Grey iron filings beside yellow sulfur grains",
    3,
    ["Fe", "Sulfur"],
  ],
  ["Aluminium foil", "Silvery solid", 0, ["Al"]],
  ["Sucrose crystals", "A sample of pure table sugar", 1, ["C₁₂H₂₂O₁₁"]],
  [
    "Filtered sugar solution",
    "Sugar fully dissolved in water",
    2,
    ["H₂O", "Sucrose"],
  ],
  ["Muddy water", "Fine grains suspended in water", 3, ["Water", "Mud"]],
] as const;
const decisions = [
  [
    "Muddy water",
    "An insoluble solid is suspended in a liquid.",
    "Filtration",
    "Filter paper traps suspended particles. Dissolved substances can pass through.",
  ],
  [
    "Salt solution",
    "The dissolved solid is wanted. Recovering water is unnecessary.",
    "Evaporation",
    "Water leaves as vapour, and dissolved salt remains.",
  ],
  [
    "Recover water from salt solution",
    "The liquid is wanted. Water boils and its vapour can be condensed.",
    "Distillation",
    "Collect condensed water separately. The non-volatile salt remains in the flask.",
  ],
  [
    "Dyes in water-soluble ink",
    "The dissolved dyes travel different distances on paper.",
    "Chromatography",
    "Dyes separate because they interact differently with paper and the moving solvent.",
  ],
  [
    "Iron and sulfur powders",
    "One solid is attracted to a magnet.",
    "Magnetism",
    "A magnet attracts the iron. Sulfur is left behind.",
  ],
] as const;
const methods = decisions.map((item) => item[2]);
const modes = ["Sort samples", "Choose a separation method"] as const;
export default function SubstanceSortingGame() {
  const [mode, setMode] = useState<(typeof modes)[number]>(modes[0]);
  const [index, setIndex] = useState(0),
    [caseId, setCase] = useState(0);
  const [category, setCategory] = useState<number | null>(null),
    [reason, setReason] = useState<number | null>(null),
    [method, setMethod] = useState<string>(""),
    [feedback, setFeedback] = useState("");
  const answers = useLearner().lessons["lesson-1-2"]?.answers ?? {};
  const save = useCourse((state) => state.answer);
  const card = cards[index],
    locked = answers[`sort-${index}`] !== undefined,
    count = cards.filter((_, i) => answers[`sort-${i}`] !== undefined).length;
  const situation = decisions[caseId];
  return (
    <Lab title="Pure substance or mixture?" glyph={IconFilter}>
      <Choices
        label="Separation lab activity"
        values={modes}
        current={mode}
        onChange={(next) => {
          setMode(next);
          setFeedback("");
        }}
      />
      {mode === "Sort samples" ? (
        <>
          <div className="lab-grid">
            <div className="lab-work">
              <label>
                Sample{" "}
                <NativeSelect
                  aria-label="Sample"
                  value={index}
                  onChange={(event) => {
                    setIndex(Number(event.target.value));
                    setCategory(null);
                    setReason(null);
                    setFeedback("");
                  }}
                >
                  {cards.map(([label], i) => (
                    <option key={label} value={i}>
                      {i + 1}. {label}
                      {answers[`sort-${i}`] !== undefined ? " · sorted" : ""}
                    </option>
                  ))}
                </NativeSelect>
              </label>
              <figure className="sample-effect">
                <div
                  role="img"
                  aria-label={`Illustrative sample: ${card[0]}`}
                  style={{
                    backgroundPosition: `${((index % 4) * 100) / 3}% ${Math.floor(index / 4) * 50}%`,
                  }}
                />
                <figcaption>{card[1]}</figcaption>
              </figure>
            </div>
            <div className="lab-visual">
              <strong>Particle model</strong>
              <div className="particle-tiles" data-layered={card[2] === 3}>
                {[
                  "first",
                  "second",
                  "third",
                  "fourth",
                  "fifth",
                  "sixth",
                  "seventh",
                  "eighth",
                ].map((position, i) => {
                  const particle =
                    card[3][
                      card[2] === 3 ? (i < 4 ? 0 : 1) : i % card[3].length
                    ];
                  return (
                    <span key={position} data-particle={particle}>
                      {particle}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
          {locked ? (
            <p className="notice correct" role="status">
              Sorted · {categories[card[2]]}. {reasons[card[2]]}.
            </p>
          ) : (
            <div className="lab-work">
              <label>
                Classification bin{" "}
                <NativeSelect
                  aria-label="Classification bin"
                  value={category ?? ""}
                  onChange={(event) =>
                    setCategory(
                      event.target.value === ""
                        ? null
                        : Number(event.target.value),
                    )
                  }
                >
                  <option value="">Choose a bin</option>
                  {categories.map((item, i) => (
                    <option key={item} value={i}>
                      {item}
                    </option>
                  ))}
                </NativeSelect>
              </label>
              <label>
                Particle-level reason{" "}
                <NativeSelect
                  aria-label="Particle-level reason"
                  value={reason ?? ""}
                  onChange={(event) =>
                    setReason(
                      event.target.value === ""
                        ? null
                        : Number(event.target.value),
                    )
                  }
                >
                  <option value="">Choose a reason</option>
                  {reasons.map((item, i) => (
                    <option key={item} value={i}>
                      {item}
                    </option>
                  ))}
                </NativeSelect>
              </label>
              <Button
                type="button"
                variant="primary"
                disabled={category === null || reason === null}
                onClick={() => {
                  if (category === card[2] && reason === card[2]) {
                    save("lesson-1-2", `sort-${index}`, card[2]);
                    setFeedback("");
                  } else
                    setFeedback(
                      category === card[2]
                        ? "The bin fits. Check which particle pattern supports it."
                        : "Study the particle model. Count distinct kinds and look for layering.",
                    );
                }}
              >
                Sort this sample
              </Button>
            </div>
          )}
          <div className="actions">
            <p role="status">
              {count}/12 samples sorted. {feedback}
            </p>
            {locked && index < cards.length - 1 && (
              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  setIndex(index + 1);
                  setCategory(null);
                  setReason(null);
                }}
              >
                Next sample
              </Button>
            )}
          </div>
        </>
      ) : (
        <div className="lab-work">
          <label>
            Mixture or goal{" "}
            <NativeSelect
              aria-label="Mixture or goal"
              value={caseId}
              onChange={(event) => {
                setCase(Number(event.target.value));
                setMethod("");
                setFeedback("");
              }}
            >
              {decisions.map(([label], i) => (
                <option key={label} value={i}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </label>
          <ol className="lab-flow">
            <li>Identify the mixture.</li>
            <li>{situation[1]}</li>
            <li>Choose a method that uses the difference.</li>
          </ol>
          <Choices
            label="Separation method"
            values={methods}
            current={method}
            onChange={(value) => {
              setMethod(value);
              setFeedback(
                value === situation[2]
                  ? situation[3]
                  : `${value} is not suited to that goal. Recheck the difference in step 2.`,
              );
            }}
          />
          <p className="lab-note" role="status">
            {feedback}
          </p>
        </div>
      )}
    </Lab>
  );
}
