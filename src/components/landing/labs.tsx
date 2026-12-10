"use client";

import IconArrowsMove from "@tabler/icons-react/icons/IconArrowsMove";
import IconCube from "@tabler/icons-react/icons/IconCube";
import IconLayersIntersect from "@tabler/icons-react/icons/IconLayersIntersect";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AirComparison,
  Diagram,
  particleFallback,
  StaticModel,
} from "@/components/lesson/interactive";
import { useStaticMode } from "@/components/shell/preferences";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { Choices } from "@/components/widgets/controls";
import { ParticleSimulator, SaltModel } from "@/components/widgets/registry";

export function ParticleLab() {
  const staticMode = useStaticMode();
  const element = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const target = element.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearby(true);
        observer.disconnect();
      },
      { rootMargin: "240px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const showLab = !staticMode && nearby;
  return (
    <div ref={element} className="field-particle-model">
      {showLab ? (
        <>
          <p className="field-lab-instruction">
            Change the water temperature. Then press the plunger on a sealed air
            sample and compare the particle spacing.
          </p>
          <ParticleSimulator compact />
        </>
      ) : (
        <>
          <p className="field-lab-instruction">
            Compare water in three states, then compare the air readings before
            and after pressing.
          </p>
          <div className="landing-particle-grid">
            <StaticModel {...particleFallback} />
            <section className="landing-air-comparison">
              <h3>Air in a sealed syringe</h3>
              <p>
                Volume halves while temperature, particle count, and particle
                size stay constant.
              </p>
              <AirComparison />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
const views = {
  Front: [0, 0],
  "Oblique top": [-1.03, 0.38],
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
      src={
        aqueous
          ? "/images/salt-aqueous-panel.svg"
          : "/images/salt-slice-panel.svg"
      }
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
      <div className="field-section-head field-salt-head">
        <h2 id="field-salt-title">Salt in a circuit</h2>
        <Choices
          label="Salt sample"
          values={["Solid salt", "Salt water"] as const}
          current={aqueous ? "Salt water" : "Solid salt"}
          onChange={(sample) => setAqueous(sample === "Salt water")}
          className="field-salt-controls"
        />
      </div>
      <div className="field-salt-grid">
        <section aria-labelledby="salt-circuit-label">
          <h3 id="salt-circuit-label">Circuit</h3>
          <div className="field-salt-visual">
            <Diagram
              src={
                aqueous
                  ? "/images/salt-water-circuit.svg"
                  : "/images/solid-salt-circuit.svg"
              }
              alt={
                aqueous
                  ? "Electrodes reach into salt water. The bulb lights."
                  : "Electrodes touch the solid salt. The bulb stays off."
              }
            />
          </div>
          <p>
            {aqueous
              ? "Dissolved ions carry charge between the electrodes."
              : "The ions vibrate near fixed positions in the crystal."}
          </p>
        </section>
        <section aria-labelledby="salt-particles-label">
          <h3 id="salt-particles-label">Particle model</h3>
          <ul className="field-ion-key field-salt-key" aria-label="Ion key">
            <li>
              <span data-ion="sodium" aria-hidden="true" /> Sodium ion{" "}
              <b>Na⁺</b>
            </li>
            <li>
              <span data-ion="chloride" aria-hidden="true" /> Chloride ion{" "}
              <b>Cl⁻</b>
            </li>
          </ul>
          <div className="field-salt-visual">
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
              <Choices
                label="3D orientation"
                values={["Front", "Oblique top", "Angled"] as const}
                current={view}
                onChange={setView}
                className="segmented view-controls"
                actions
              />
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
          <p className="small-note salt-mode-status" role="status">
            {staticMode
              ? "Static diagram."
              : mode === "failed"
                ? "3D unavailable. The diagram shows the same particles."
                : mode === "loading"
                  ? "Opening 3D…"
                  : ""}
          </p>
          <p className="small-note">
            {showing && aqueous
              ? "Ions share the depth of the view. Where markers overlap, the ions are still separate."
              : aqueous
                ? "The shaded area represents water."
                : "Small positive and large negative ions alternate in the lattice."}
          </p>
        </section>
      </div>
      <section className="field-notation" aria-labelledby="salt-notation-label">
        <h3 id="salt-notation-label">Notation</h3>
        <p className="field-equation">
          {aqueous ? "NaCl(s) → Na⁺(aq) + Cl⁻(aq)" : "Na⁺ : Cl⁻ = 1 : 1"}
        </p>
        <p>
          {aqueous
            ? "(aq) means the ions are dispersed in water."
            : "The 1:1 ratio repeats throughout the solid lattice."}
        </p>
      </section>
    </>
  );
}
