"use client";

import { ArrowRight, Box, CircuitBoard, Layers3, RotateCw } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { GlossaryTerm } from "@/components/lesson/glossary";
import {
  Diagram,
  particleFallback,
  StaticModel,
} from "@/components/lesson/interactive";
import { LiteToggle, useStaticMode } from "@/components/shell/preferences";
import { ParticleSimulator, SaltModel } from "@/components/widgets/registry";

export function HeroLab() {
  const staticMode = useStaticMode();
  return staticMode ? (
    <StaticModel {...particleFallback} />
  ) : (
    <ParticleSimulator compact />
  );
}
export function SaltExplorer() {
  const [aqueous, setAqueous] = useState(false);
  const [show, setShow] = useState(false);
  const [angle, setAngle] = useState(0);
  const [step, setStep] = useState(0);
  const staticMode = useStaticMode();
  const fallback = (
    <Diagram
      src={aqueous ? "/images/aqueous.svg" : "/images/lattice.svg"}
      alt={
        aqueous
          ? "Two kinds of dissolved ions spread through water"
          : "Repeating pattern of alternating sodium and chloride ions"
      }
    />
  );
  return (
    <>
      <fieldset className="segmented">
        <legend className="sr-only">Salt sample</legend>
        <button
          type="button"
          aria-pressed={!aqueous}
          onClick={() => setAqueous(false)}
        >
          {!aqueous && !staticMode && (
            <motion.span layoutId="salt-selection" className="salt-selection" />
          )}
          <span>Solid salt</span>
        </button>
        <button
          type="button"
          aria-pressed={aqueous}
          onClick={() => setAqueous(true)}
        >
          {aqueous && !staticMode && (
            <motion.span layoutId="salt-selection" className="salt-selection" />
          )}
          <span>Salt water</span>
        </button>
      </fieldset>
      <div className="bridge-grid">
        <article>
          <div className="field-index">
            <CircuitBoard size={18} /> What you see
          </div>
          <h3>{aqueous ? "Clear solution" : "Salt crystals"}</h3>
          <div className="bridge-visual">
            <Diagram
              src={
                aqueous
                  ? "/images/salt-water-circuit.svg"
                  : "/images/solid-salt-circuit.svg"
              }
              alt={
                aqueous
                  ? "Salt water completes the circuit and the bulb lights."
                  : "Solid salt is in the circuit and the bulb stays off."
              }
            />
          </div>
          <p>
            {aqueous
              ? "The bulb lights when dissolved ions can carry charge."
              : "The bulb stays off when the dry salt is in the circuit."}
          </p>
        </article>
        <article>
          <div className="field-index">
            <Box size={18} /> Particle view
          </div>
          <h3>
            {aqueous ? "Ions spread through water" : "A repeating ion lattice"}
          </h3>
          <div className="bridge-visual">
            {show && !staticMode ? (
              <SaltModel
                aqueous={aqueous}
                angle={angle}
                step={step}
                fallback={fallback}
              />
            ) : (
              fallback
            )}
          </div>
          <div className="actions">
            <button
              className="button secondary"
              type="button"
              disabled={staticMode}
              onClick={() => setShow(!show)}
            >
              {show && !staticMode ? "Show diagram" : "Open 3D model"}
            </button>
            {show && !staticMode && (
              <button
                className="icon-button"
                type="button"
                aria-label="Turn model a quarter turn"
                onClick={() => setAngle(angle + Math.PI / 2)}
              >
                <RotateCw size={17} />
              </button>
            )}
            {show && !staticMode && aqueous && (
              <button
                className="button secondary"
                type="button"
                onClick={() => setStep(step + 1)}
              >
                Move ions
              </button>
            )}
          </div>
          <p className="chem-key">
            <span className="key-sodium" /> Na⁺{" "}
            <span className="key-chloride" /> Cl⁻
          </p>
        </article>
        <article>
          <div className="field-index">
            <Layers3 size={18} /> Symbol view
          </div>
          <h3>{aqueous ? "Mobile ions" : "A 1 : 1 ratio"}</h3>
          <div className="formula">
            <span>{aqueous ? "NaCl(s)" : "Na (2, 8, 1)"}</span>
            <ArrowRight size={18} aria-hidden />
            <span>{aqueous ? "Na⁺(aq) + Cl⁻(aq)" : "Cl (2, 8, 7)"}</span>
            {!aqueous && <strong>NaCl</strong>}
          </div>
          <p>
            {aqueous
              ? "The (aq) label means the ion is in water."
              : "One sodium ion for every chloride ion in the crystal."}
          </p>
        </article>
      </div>
    </>
  );
}
export function StudyTools() {
  const staticMode = useStaticMode();
  return (
    <div className="study-grid">
      <article>
        <h3>15-minute resumable blocks</h3>
        <p>Pick up at the stage you last opened.</p>
        <div className="study-demo">
          <strong>Heating, Cooling, and Particle Motion</strong>
          <progress value={2} max={4} aria-label="Stage 2 of 4" />
          <small>Stage 2 of 4 · Predict</small>
        </div>
      </article>
      <article>
        <h3>One-tap Lite Mode</h3>
        <p>Switch between live models and diagrams.</p>
        <div className="study-demo">
          <LiteToggle />{" "}
          <span className="muted" role="status">
            {staticMode ? "Static diagrams" : "Live models"}
          </span>
          {staticMode && (
            <Diagram
              src="/images/particles.svg"
              alt="Three static particle states"
            />
          )}
        </div>
      </article>
      <article>
        <h3>Plain English + local glossary</h3>
        <p>Tap a word to hear it and check its meaning.</p>
        <div className="study-demo">
          <GlossaryTerm termId="isotope" />
        </div>
      </article>
    </div>
  );
}
