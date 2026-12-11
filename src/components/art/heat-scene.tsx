"use client";

import { useEffect, useRef, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { Water } from "./parts";

type Phase = "Solid" | "Liquid" | "Gas";
const phaseAt = (t: number): Phase =>
  t <= 0 ? "Solid" : t < 100 ? "Liquid" : "Gas";
const says: Record<Phase, string> = {
  Solid: "Particles vibrate in place, held in rows.",
  Liquid: "Particles stay close and slide past one another.",
  Gas: "Particles break away and move in all directions.",
};
const COUNT = 45;
const home = (i: number) => [156 + (i % 9) * 56, 215 + Math.floor(i / 9) * 52];
const rest = (i: number, phase: Phase) => {
  if (phase === "Solid") return home(i);
  if (phase === "Liquid")
    return [
      82 + (i % 12) * 54 + (Math.floor(i / 12) % 2) * 22,
      422 - Math.floor(i / 12) * 44,
    ];
  return [78 + ((i * 197) % 610), 66 + ((i * 131) % 350)];
};

export function HeatScene() {
  const [temperature, setTemperature] = useState(-20);
  const phase = phaseAt(temperature);
  const stage = useRef<SVGSVGElement>(null);
  const live = useRef(temperature);
  live.current = temperature;
  const staticMode = useStaticMode();

  useEffect(() => {
    const svg = stage.current;
    if (!svg) return;
    const nodes = [...svg.querySelectorAll<SVGGElement>("[data-particle]")];
    if (staticMode) {
      nodes.forEach((node, i) => {
        const [x, y] = rest(i, phase);
        node.setAttribute("transform", `translate(${x} ${y})`);
      });
    }
  }, [phase, staticMode]);

  useEffect(() => {
    const svg = stage.current;
    if (!svg || staticMode) return;
    const nodes = [...svg.querySelectorAll<SVGGElement>("[data-particle]")];
    const particles = nodes.map((_, i) => {
      const [x, y] = rest(i, phaseAt(live.current));
      return { x, y, vx: Math.cos(i * 2.4), vy: Math.sin(i * 2.4) };
    });
    let frame = 0;
    const tick = (ms: number) => {
      const time = ms / 1000;
      const heat = (live.current + 20) / 150;
      const now = phaseAt(live.current);
      particles.forEach((p, i) => {
        if (now === "Solid") {
          const [hx, hy] = home(i);
          p.x += (hx + Math.sin(time * 14 + i) * (1 + heat * 14) - p.x) * 0.15;
          p.y += (hy + Math.cos(time * 16 + i) * (1 + heat * 14) - p.y) * 0.15;
        } else {
          const speed = now === "Gas" ? 4 + heat * 4 : 0.5 + heat * 1.8;
          const size = Math.hypot(p.vx, p.vy) || 1;
          p.vx = (p.vx / size) * speed;
          p.vy = (p.vy / size) * speed;
          if (now === "Liquid") {
            p.vx += Math.random() * 0.7 - 0.35;
            p.vy += Math.random() * 0.7 - 0.35;
            if (p.y < 290) p.vy += 1.1;
          }
          p.x += p.vx;
          p.y += p.vy;
          if (now === "Liquid")
            for (const q of particles) {
              if (q === p) continue;
              const dx = p.x - q.x;
              const dy = p.y - q.y;
              const d = Math.hypot(dx, dy);
              if (d > 0 && d < 50) {
                p.x += (dx / d) * (50 - d) * 0.35;
                p.y += (dy / d) * (50 - d) * 0.35;
              }
            }
          if (p.x < 52 || p.x > 708) {
            p.x = Math.min(708, Math.max(52, p.x));
            p.vx *= -1;
          }
          if (p.y < 52 || p.y > 424) {
            p.y = Math.min(424, Math.max(52, p.y));
            p.vy *= -1;
          }
        }
        nodes[i].setAttribute("transform", `translate(${p.x} ${p.y})`);
      });
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    watch.observe(svg);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [staticMode]);

  return (
    <div className="heat-lab">
      <svg
        ref={stage}
        className="heat-stage"
        viewBox="0 0 760 490"
        role="img"
        aria-label={`Water particles at ${temperature} degrees Celsius, ${phase.toLowerCase()}. ${says[phase]}`}
      >
        <rect x="20" y="16" width="720" height="440" rx="28" fill="#2c2f9e" />
        {Array.from({ length: COUNT }, (_, i) => {
          const [x, y] = home(i);
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed particle set.
            <g key={i} data-particle transform={`translate(${x} ${y})`}>
              <g transform="scale(1.7)">
                <Water />
              </g>
            </g>
          );
        })}
        <rect
          x="20"
          y="16"
          width="720"
          height="440"
          rx="28"
          fill="none"
          stroke="#16143d"
          strokeWidth="8"
        />
      </svg>
      <div className="heat-read">
        <output htmlFor="heat-temperature">{temperature} °C</output>
        <strong data-phase={phase}>{phase}</strong>
        <p>{says[phase]}</p>
        <input
          id="heat-temperature"
          type="range"
          min={-20}
          max={130}
          value={temperature}
          aria-label="Water temperature in degrees Celsius"
          onChange={(event) => setTemperature(Number(event.target.value))}
        />
      </div>
    </div>
  );
}
