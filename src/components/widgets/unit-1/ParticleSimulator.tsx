"use client";

import {
  FlaskConical,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Thermometer,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const count = 36;
const diameter = 12;
const modelWidth = 640;
const modelHeight = 305;
const phases = {
  solid: {
    title: "Solid",
    spacing: "Close · fixed pattern",
    detail: "Vibrate around fixed positions.",
  },
  liquid: {
    title: "Liquid",
    spacing: "Close · free to slide",
    detail: "Stay close and slide past each other.",
  },
  gas: {
    title: "Gas",
    spacing: "Far apart · random motion",
    detail: "Move freely in all directions.",
  },
};

function seed(index: number, offset: number) {
  return ((index * 193 + offset * 37 + index * index * 11) % 997) / 997;
}

export default function ParticleSimulator({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [temperature, setTemperature] = useState(compact ? 24 : 20);
  const [compressed, setCompressed] = useState(false);
  const [running, setRunning] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage =
    temperature <= 0 ? "solid" : temperature < 100 ? "liquid" : "gas";
  const phase = phases[stage];
  const squeeze = compressed && stage === "gas";
  const range = squeeze ? modelWidth / 2 : modelWidth;

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const particles = Array.from({ length: count }, (_, i) => ({
      x: 21 + seed(i, 3) * (range - 42),
      y: 22 + seed(i, 7) * (modelHeight - 44),
      vx: 2 * seed(i, 11) - 1,
      vy: 2 * seed(i, 17) - 1,
    }));
    let frame = 0;
    let last = 0;
    let time = 0;
    function draw(timestamp: number, ctx: CanvasRenderingContext2D) {
      const dt = last ? Math.min((timestamp - last) / 16.7, 2) : 0;
      last = timestamp;
      time += (dt * (temperature + 40)) / 70;
      ctx.clearRect(0, 0, modelWidth, modelHeight);
      if (squeeze) {
        ctx.fillStyle = "#103c40";
        ctx.fillRect(range + 2, 0, modelWidth - range, modelHeight);
        ctx.strokeStyle = "#e2bd79";
        ctx.lineWidth = 4;
        ctx.strokeRect(range - 2, 0, 6, modelHeight);
      }
      for (const [i, p] of particles.entries()) {
        let x: number;
        let y: number;
        if (stage === "gas") {
          p.x += p.vx * dt * 4.7;
          p.y += p.vy * dt * 4.7;
          if (p.x < 12 || p.x > range - 12) {
            p.vx *= -1;
            p.x = Math.max(12, Math.min(p.x, range - 12));
          }
          if (p.y < 12 || p.y > modelHeight - 12) {
            p.vy *= -1;
            p.y = Math.max(12, Math.min(p.y, modelHeight - 12));
          }
          x = p.x;
          y = p.y;
        } else {
          const column = i % 12;
          const row = Math.floor(i / 12);
          const amplitude = stage === "solid" ? 2 : 12;
          const liquid = stage === "liquid";
          x =
            104 +
            column * 39 +
            Math.sin(time * 0.05 + i * 2.2) * amplitude +
            (liquid ? Math.sin(i * 6) * 9 : 0);
          y =
            134 +
            row * 34 +
            Math.cos(time * 0.06 + i * 1.7) * amplitude +
            (liquid ? Math.cos(i * 5) * 13 : 0);
        }
        ctx.beginPath();
        ctx.arc(x, y, diameter / 2, 0, Math.PI * 2);
        ctx.fillStyle = i % 5 ? "#a4e6d9" : "#e9bc72";
        ctx.fill();
        ctx.strokeStyle = i % 5 ? "#d0f5ec" : "#f6d6a0";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (running) frame = requestAnimationFrame((t) => draw(t, ctx));
    }
    draw(0, context);
    return () => cancelAnimationFrame(frame);
  }, [temperature, stage, range, squeeze, running]);

  return (
    <section
      className="lab"
      aria-label="Temperature and particle motion simulator"
    >
      <div className="lab-top">
        <div className="lab-name">
          <span>
            <FlaskConical size={19} aria-hidden />
          </span>
          <div>
            <strong>Particle motion lab</strong>
            <small>
              {compact ? "Interactive preview" : "Water and trapped air"}
            </small>
          </div>
        </div>
        <span className="lab-indicator">
          <i /> {running ? "Live model" : "Paused"}
        </span>
      </div>
      <div className="lab-view">
        <div className="lab-view-label">
          <span>{stage === "gas" ? "TRAPPED GAS" : "WATER SAMPLE"}</span>
          <strong>{phase.title}</strong>
        </div>
        <canvas
          ref={canvas}
          width={modelWidth}
          height={modelHeight}
          role="img"
          aria-label={`${count} ${phase.title.toLowerCase()} particles. ${phase.detail} ${squeeze ? "The gas occupies half the chamber." : ""}`}
        />
        <div className="lab-scale">
          <span /> model view
        </div>
      </div>
      <div className="lab-data">
        <div>
          <small>Particle count</small>
          <strong>{count}</strong>
        </div>
        <div>
          <small>Model diameter</small>
          <strong>{diameter} px</strong>
        </div>
        <div>
          <small>{squeeze ? "Chamber volume" : "Particle spacing"}</small>
          <strong>{squeeze ? "50%" : phase.spacing}</strong>
        </div>
      </div>
      <div className="lab-controls">
        <label className="temperature-label">
          <Thermometer size={19} aria-hidden /> Temperature{" "}
          <output>{temperature} °C</output>
          <input
            type="range"
            min={0}
            max={120}
            value={temperature}
            onChange={(event) => {
              const next = Number(event.target.value);
              setTemperature(next);
              if (next < 100) setCompressed(false);
            }}
          />
        </label>
        <div className="range-ends" aria-hidden="true">
          <span>0 °C · Solid</span>
          <span>100 °C · Gas</span>
          <span>120 °C</span>
        </div>
        <div className="lab-actions">
          <button
            type="button"
            className="button secondary"
            aria-pressed={squeeze}
            onClick={() => {
              if (stage !== "gas") setTemperature(105);
              setCompressed(!squeeze);
            }}
          >
            {squeeze ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
            {squeeze ? "Release syringe" : "Compress syringe"}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={running ? "Pause particles" : "Play particles"}
            onClick={() => setRunning(!running)}
          >
            {running ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Reset model"
            onClick={() => {
              setTemperature(compact ? 24 : 20);
              setCompressed(false);
              setRunning(true);
            }}
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
