"use client";

import IconArrowsDiagonalMinimize2 from "@tabler/icons-react/icons/IconArrowsDiagonalMinimize2";
import IconFlask2 from "@tabler/icons-react/icons/IconFlask2";
import IconPlayerPause from "@tabler/icons-react/icons/IconPlayerPause";
import IconPlayerPlay from "@tabler/icons-react/icons/IconPlayerPlay";
import IconRotate from "@tabler/icons-react/icons/IconRotate";
import IconTemperature from "@tabler/icons-react/icons/IconTemperature";
import { useEffect, useId, useRef, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  airTemperature,
  markerDiameter,
  particleCount,
  phases,
  waterPhase,
} from "@/lib/particle-model";
import { useCourse } from "@/lib/storage/store";
import { Choices } from "../controls";

const width = 640;
const height = 275;
const referenceTemperature = 20;
const modelMotionAt = (degrees: number) => 0.45 + degrees / 80;
function seed(index: number, channel: number) {
  // Mix independent streams for each coordinate and direction.
  let value =
    Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(channel + 1, 0x85ebca77);
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return ((value ^ (value >>> 16)) >>> 0) / 2 ** 32;
}
function bounded(value: number, limit: number) {
  const period = 2 * limit;
  const position = ((value % period) + period) % period;
  return position <= limit ? position : period - position;
}
export default function ParticleSimulator({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [experiment, setExperiment] = useState<"water" | "air">("water");
  const [temperature, setTemperature] = useState(referenceTemperature);
  const [compressed, setCompressed] = useState(false);
  const [running, setRunning] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const staticMode = useStaticMode();
  useEffect(() => {
    if (staticMode) setRunning(false);
  }, [staticMode]);
  const temperatureLabel = useId();
  const time = useRef(0);
  const wall = useRef(width);
  const air = experiment === "air";
  const degrees = air ? airTemperature : temperature;
  const phase = air ? "gas" : waterPhase(temperature);
  const volume = air && compressed ? 50 : 100;
  const motionRate = modelMotionAt(degrees);
  const rateLabel = (motionRate / modelMotionAt(referenceTemperature)).toFixed(
    2,
  );

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    let frame = 0;
    let last = 0;
    const target = (width * volume) / 100;
    function draw(now: number, ctx: CanvasRenderingContext2D) {
      const elapsed = last ? Math.min((now - last) / 1000, 0.045) : 0;
      last = now;
      if (running) time.current += elapsed * motionRate;
      const t = time.current;
      wall.current += (target - wall.current) * (1 - Math.exp(-18 * elapsed));
      if (!running || Math.abs(target - wall.current) < 0.4)
        wall.current = target;
      ctx.clearRect(0, 0, width, height);
      if (air) {
        ctx.fillStyle = compact ? "#d0dcd0" : "#224448";
        ctx.fillRect(wall.current, 0, width - wall.current, height);
        ctx.strokeStyle = compact ? "#824427" : "#e2bd79";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(wall.current - 2, 0);
        ctx.lineTo(wall.current - 2, height);
        ctx.stroke();
      }
      for (let i = 0; i < particleCount; i++) {
        let x: number;
        let y: number;
        if (phase === "gas") {
          const gasWidth = wall.current - 24;
          x =
            12 +
            bounded(
              seed(i, 3) * gasWidth +
                t * (46 + seed(i, 11) * 98) * (seed(i, 19) < 0.5 ? -1 : 1),
              gasWidth,
            );
          y =
            15 +
            bounded(
              seed(i, 7) * (height - 34) +
                t * (38 + seed(i, 17) * 72) * (seed(i, 23) < 0.5 ? -1 : 1),
              height - 34,
            );
        } else if (phase === "liquid") {
          x =
            100 + bounded(seed(i, 3) * 440 + t * (14 + seed(i, 11) * 40), 440);
          y = 126 + bounded(seed(i, 7) * 115 + t * (9 + seed(i, 17) * 25), 115);
        } else {
          x = 109 + (i % 12) * 38 + Math.sin(t * 6 + i) * 2.3;
          y = 148 + Math.floor(i / 12) * 33 + Math.cos(t * 7 + i * 1.7) * 2.3;
        }
        ctx.beginPath();
        ctx.arc(x, y, markerDiameter / 2, 0, 2 * Math.PI);
        ctx.fillStyle = compact ? "#265d4f" : "#a4e6d9";
        ctx.fill();
        ctx.strokeStyle = compact ? "#0c4035" : "#d0f5ec";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (running)
        frame = requestAnimationFrame((timestamp) => draw(timestamp, ctx));
    }
    draw(0, context);
    return () => cancelAnimationFrame(frame);
  }, [air, compact, motionRate, phase, running, volume]);

  function choose(next: "water" | "air") {
    setExperiment(next);
    wall.current = next === "air" && compressed ? width / 2 : width;
    setAnnouncement(
      next === "air"
        ? `Trapped air at fixed ${airTemperature} °C. Chamber volume ${compressed ? 50 : 100} percent.`
        : `Water at ${temperature} °C. ${phases[waterPhase(temperature)].name}.`,
    );
  }
  function record() {
    const state = useCourse.getState();
    const key = air
      ? compressed
        ? "air-after"
        : "air-before"
      : "water-observation";
    state.writing(
      `lesson-1-1-${key}`,
      air
        ? `${volume}% volume · ${airTemperature} °C · ${particleCount} particles · ${markerDiameter} px markers`
        : `${degrees} °C · ${phases[phase].name} · ${rateLabel}× motion index relative to 20 °C`,
    );
    setAnnouncement("Observation recorded.");
  }
  return (
    <section className="lab" aria-label="Particle experiments">
      <header className="lab-top">
        <div className="lab-name">
          <span>
            <AppIcon glyph={IconFlask2} />
          </span>
          <strong>Particle experiments</strong>
        </div>
        <span className="lab-indicator">
          <i /> {running ? "Live" : "Paused"}
        </span>
      </header>
      <Choices
        label="Choose an experiment"
        values={["Heat water", "Compress air"] as const}
        current={air ? "Compress air" : "Heat water"}
        onChange={(next) => choose(next === "Compress air" ? "air" : "water")}
        className="segmented experiment-tabs"
        actions
      />
      <div className="lab-view">
        <div className="lab-view-label">
          <span>{air ? "SEALED SYRINGE" : "WATER SAMPLE"}</span>
          <strong>{phases[phase].name}</strong>
        </div>
        <canvas
          ref={canvas}
          width={width}
          height={height}
          role="img"
          aria-label={`${phases[phase].name} model. ${particleCount} equal-sized markers. ${phases[phase].movement}.`}
        />
        <div className="lab-scale">
          <span /> model view
        </div>
      </div>
      <div className="lab-data">
        <div>
          <small>Particle count</small>
          <strong>{particleCount}</strong>
        </div>
        <div>
          <small>Model diameter</small>
          <strong>{markerDiameter} px</strong>
        </div>
        <div>
          <small>{air ? "Chamber volume" : "Motion index"}</small>
          <strong>{air ? `${volume}%` : `${rateLabel}×`}</strong>
        </div>
      </div>
      <div className="lab-controls">
        {air ? (
          <p className="model-assumption">
            <AppIcon glyph={IconTemperature} size="small" />{" "}
            <strong>{airTemperature} °C</strong> held constant in this model.
          </p>
        ) : (
          <>
            <div className="temperature-label">
              <AppIcon glyph={IconTemperature} />
              <Label asChild>
                <span id={temperatureLabel}>Water temperature</span>
              </Label>
              <output aria-hidden="true">{temperature} °C</output>
              <Slider
                min={0}
                max={120}
                value={temperature}
                onValueChange={setTemperature}
                thumbProps={{
                  "aria-labelledby": temperatureLabel,
                  "aria-valuetext": `${temperature} degrees Celsius, ${phases[phase].name.toLowerCase()}, ${rateLabel} times the model motion at 20 degrees Celsius`,
                }}
              />
            </div>
            <p className="model-assumption">
              Simplified water phases at normal atmospheric pressure. Mixed
              phases at the boundaries are omitted. The motion index is 1.00× at
              20 °C. It describes how fast the animation runs. It does not
              measure particle speed.
            </p>
          </>
        )}
        <div className="lab-actions">
          {air && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const next = !compressed;
                setCompressed(next);
                setAnnouncement(
                  `Volume ${next ? "halved to 50" : "restored to 100"} percent. Temperature remains ${airTemperature} °C. Particle count and diameter stay fixed.`,
                );
              }}
            >
              <AppIcon glyph={IconArrowsDiagonalMinimize2} />
              {compressed ? "Release plunger" : "Press plunger"}
            </Button>
          )}
          {!compact && (
            <Button type="button" variant="secondary" onClick={record}>
              Record observation
            </Button>
          )}
          <span className="lab-spacer" />
          <Button
            type="button"
            variant="ghost"
            aria-label={running ? "Pause particles" : "Play particles"}
            onClick={() => setRunning(!running)}
          >
            {running ? (
              <AppIcon glyph={IconPlayerPause} />
            ) : (
              <AppIcon glyph={IconPlayerPlay} />
            )}
            {running ? "Pause" : "Play"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            aria-label="Reset experiment"
            onClick={() => {
              if (air) setCompressed(false);
              else setTemperature(referenceTemperature);
              setRunning(true);
              setAnnouncement("Experiment reset.");
            }}
          >
            <AppIcon glyph={IconRotate} /> Reset
          </Button>
        </div>
        <p className="model-state" role="status">
          {announcement ||
            (air
              ? "The same particles move through the chamber."
              : `${phases[phase].movement}.`)}
        </p>
      </div>
    </section>
  );
}
