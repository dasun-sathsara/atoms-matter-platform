"use client";

import IconArrowsMove from "@tabler/icons-react/icons/IconArrowsMove";
import IconCube from "@tabler/icons-react/icons/IconCube";
import IconLayersIntersect from "@tabler/icons-react/icons/IconLayersIntersect";
import { motion } from "motion/react";
import { useCallback, useState } from "react";
import {
  Diagram,
  particleFallback,
  StaticModel,
} from "@/components/lesson/interactive";
import { useStaticMode } from "@/components/shell/preferences";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { ParticleSimulator, SaltModel } from "@/components/widgets/registry";

export function HeroLab() {
  const staticMode = useStaticMode();
  return staticMode ? (
    <StaticModel {...particleFallback} />
  ) : (
    <ParticleSimulator compact />
  );
}
const views = {
  Front: [0, 0],
  Top: [-Math.PI / 2, 0],
  Angled: [0.45, -0.55],
} as const;
export function SaltExplorer() {
  const [aqueous, setAqueous] = useState(false);
  const [mode, setMode] = useState<"diagram" | "loading" | "live" | "failed">(
    "diagram",
  );
  const [revision, setRevision] = useState(0);
  const [view, setView] = useState<keyof typeof views>("Angled");
  const [step, setStep] = useState(0);
  const staticMode = useStaticMode();
  const ready = useCallback(() => setMode("live"), []);
  const failure = useCallback(() => setMode("failed"), []);
  const fallback = (
    <Diagram
      src={aqueous ? "/images/aqueous.svg" : "/images/lattice.svg"}
      alt={
        aqueous
          ? "Separate sodium and chloride ions dispersed through water."
          : "Alternating sodium and chloride ions in a repeating lattice."
      }
    />
  );
  const showing = !staticMode && (mode === "live" || mode === "loading");
  return (
    <>
      <fieldset className="segmented">
        <legend className="sr-only">Salt sample</legend>
        {[false, true].map((wet) => (
          <Button
            variant="bare"
            key={String(wet)}
            type="button"
            aria-pressed={aqueous === wet}
            onClick={() => setAqueous(wet)}
          >
            {aqueous === wet && !staticMode && (
              <motion.span
                layoutId="salt-selection"
                className="salt-selection"
                transition={{ type: "spring", stiffness: 440, damping: 35 }}
              />
            )}
            <span>{wet ? "Salt water" : "Solid salt"}</span>
          </Button>
        ))}
      </fieldset>
      <div className="bridge-grid">
        <article>
          <h3>What you see</h3>
          <div className="bridge-visual">
            <Diagram
              src={
                aqueous
                  ? "/images/salt-water-circuit.svg"
                  : "/images/solid-salt-circuit.svg"
              }
              alt={
                aqueous
                  ? "The bulb lights in the salt-water circuit."
                  : "The bulb stays off in the solid-salt circuit."
              }
            />
          </div>
          <p>
            {aqueous
              ? "The bulb lights because dissolved ions carry charge."
              : "The bulb stays off because the ions are held in place."}
          </p>
        </article>
        <article>
          <h3>Particles</h3>
          <div className="bridge-visual">
            {showing ? (
              <SaltModel
                key={revision}
                aqueous={aqueous}
                angle={views[view]}
                step={step}
                fallback={fallback}
                onReady={ready}
                onFailure={failure}
              />
            ) : (
              fallback
            )}
          </div>
          <div className="actions salt-actions">
            <Button
              variant="secondary"
              type="button"
              disabled={staticMode}
              onClick={() => {
                if (showing) setMode("diagram");
                else {
                  setRevision(revision + 1);
                  setMode("loading");
                }
              }}
            >
              <AppIcon
                glyph={showing ? IconLayersIntersect : IconCube}
                size="small"
              />
              {showing
                ? "Show diagram"
                : mode === "failed"
                  ? "Retry 3D"
                  : "Open 3D model"}
            </Button>
            {mode === "live" && !staticMode && (
              <fieldset className="segmented view-controls">
                <legend className="sr-only">3D orientation</legend>
                {Object.keys(views).map((option) => (
                  <Button
                    variant="bare"
                    type="button"
                    key={option}
                    aria-pressed={view === option}
                    onClick={() => setView(option as keyof typeof views)}
                  >
                    {option}
                  </Button>
                ))}
              </fieldset>
            )}
            {mode === "live" && !staticMode && aqueous && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStep(step + 1)}
              >
                <AppIcon glyph={IconArrowsMove} size="small" /> Move ions
              </Button>
            )}
          </div>
          <p className="small-note" role="status">
            {staticMode
              ? "Static diagram."
              : mode === "failed"
                ? "3D unavailable. The diagram shows the same particles."
                : mode === "loading"
                  ? "Opening 3D…"
                  : mode === "live"
                    ? `${view} view.`
                    : ""}
          </p>
          <p className="chem-key">
            <span className="key-sodium" /> Na⁺{" "}
            <span className="key-chloride" /> Cl⁻
          </p>
        </article>
        <article>
          <h3>Symbols</h3>
          <div className="formula">
            <strong>
              {aqueous ? "NaCl(s) → Na⁺(aq) + Cl⁻(aq)" : "Na⁺ : Cl⁻ = 1 : 1"}
            </strong>
          </div>
          <p>
            {aqueous
              ? "(aq) means the ions are dispersed in water."
              : "The 1:1 ratio repeats throughout the solid lattice."}
          </p>
        </article>
      </div>
    </>
  );
}
