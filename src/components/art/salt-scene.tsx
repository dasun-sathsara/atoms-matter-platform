"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bulb, colors, ink, Particle, Water } from "./parts";

// 24 ions: a 6 by 4 slice of the lattice, 12 of each kind. In water each ion
// moves to its own spot, biased toward the oppositely charged electrode.
const ions = Array.from({ length: 24 }, (_, i) => {
  const row = Math.floor(i / 6);
  const col = i % 6;
  const sodium = (row + col) % 2 === 0;
  const slot = Math.floor(i / 2);
  const column = (sodium ? [428, 492, 572] : [228, 308, 374])[slot % 3];
  return {
    id: i,
    sodium,
    solid: [252 + col * 59, 465 + row * 57],
    dissolved: [
      column + ((i * 7) % 15) - 7,
      385 + Math.floor(slot / 3) * 76 + ((i * 11) % 17) - 8,
    ],
  };
});
const waters = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  x: 195 + ((i * 97) % 410),
  y: 358 + ((i * 61) % 290),
  turn: ((i * 47) % 120) - 60,
}));
const beaker =
  "M146 268Q146 300 172 300V630Q172 668 210 668H590Q628 668 628 630V300Q628 268 654 268";

export function SaltScene() {
  const [wet, setWet] = useState(false);
  return (
    <>
      <div className="hero-copy-block">
        <h1 id="home-title">
          Why does salt water <span>light a bulb?</span>
        </h1>
        <p className="hero-lede">
          Dry salt can’t. Add water and follow the ions, the charged particles
          salt is made of.
        </p>
        <div className="hero-actions">
          <Button
            variant="bare"
            className="cta cta-sun"
            aria-pressed={wet}
            onClick={() => setWet(!wet)}
          >
            {wet ? "Dry it out" : "Pour in water"}
          </Button>
          <Link className="cta cta-line" href="/course">
            Start learning
          </Link>
        </div>
        <p className="hero-status" role="status">
          {wet
            ? "In water the ions separate. They drift toward the oppositely charged electrodes, carry charge, and the bulb lights."
            : "Dry salt: every ion is held in place in the lattice. No current flows."}
        </p>
      </div>
      <svg
        className="salt-stage"
        data-wet={wet || undefined}
        viewBox="0 0 800 700"
        role="img"
        aria-label={
          wet
            ? "A beaker of salt water wired to a battery and a lit bulb. Chloride ions drift to the positive electrode and sodium ions to the negative one."
            : "A beaker of dry salt wired to a battery and a bulb. Sodium and chloride ions sit in a fixed grid and the bulb is off."
        }
      >
        <defs>
          <radialGradient id="bulb-glow">
            <stop offset="0" stopColor="#fff6b0" stopOpacity=".95" />
            <stop offset=".35" stopColor="#ffd84d" stopOpacity=".5" />
            <stop offset="1" stopColor="#ffd84d" stopOpacity="0" />
          </radialGradient>
          <clipPath id="beaker-inside">
            <path d="M172 300H628V630Q628 668 590 668H210Q172 668 172 630Z" />
          </clipPath>
        </defs>
        <circle
          className="salt-halo"
          cx="400"
          cy="112"
          r="210"
          fill="url(#bulb-glow)"
        />
        <g
          fill="none"
          stroke={ink}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M262 380V120H358M442 120H538V380" />
        </g>
        <path
          className="salt-current"
          d="M262 380V120H538V380"
          fill="none"
          stroke="#ffe37a"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray="1 56"
        />
        <Bulb x={400} y={108} lit={wet} />
        <rect
          x="252"
          y="92"
          width="76"
          height="54"
          rx="10"
          fill="#ff6b6b"
          stroke={ink}
          strokeWidth="7"
        />
        <text
          x="290"
          y="130"
          textAnchor="middle"
          fontSize="32"
          fontWeight="700"
          fill="#fff"
        >
          + −
        </text>
        <g clipPath="url(#beaker-inside)">
          <g className="salt-water">
            <path
              d="M150 345Q210 330 270 345T390 345T510 345T630 345T750 345V700H150Z"
              fill={colors.water}
            />
            {waters.map((w) => (
              <g key={w.id} opacity={0.75}>
                <Water x={w.x} y={w.y} turn={w.turn} />
              </g>
            ))}
          </g>
          <rect
            x="242"
            y="330"
            width="40"
            height="290"
            rx="12"
            fill="#ff7b7b"
            stroke={ink}
            strokeWidth="7"
          />
          <rect
            x="518"
            y="330"
            width="40"
            height="290"
            rx="12"
            fill="#8d95cf"
            stroke={ink}
            strokeWidth="7"
          />
          {ions.map((ion) => {
            const [x, y] = wet ? ion.dissolved : ion.solid;
            return (
              <g
                key={ion.id}
                className="salt-ion"
                style={{ transform: `translate(${x}px, ${y}px)` }}
              >
                <g
                  className="salt-jiggle"
                  style={{ animationDelay: `${-(ion.id % 7) * 0.37}s` }}
                >
                  <Particle
                    r={ion.sodium ? 25 : 32}
                    fill={ion.sodium ? colors.sodium : colors.chloride}
                    label={ion.sodium ? "Na⁺" : "Cl⁻"}
                  />
                </g>
              </g>
            );
          })}
        </g>
        <g
          fontSize="40"
          fontWeight="700"
          fill="#fff"
          textAnchor="middle"
          stroke={ink}
          strokeWidth="7"
          paintOrder="stroke"
        >
          <text x="228" y="266">
            +
          </text>
          <text x="572" y="266">
            −
          </text>
        </g>
        <g fill="none" strokeLinecap="round">
          <path d={beaker} stroke={ink} strokeWidth="19" />
          <path d={beaker} stroke="#eaf4ff" strokeWidth="8" />
          <path d="M198 340V600" stroke="#fff" strokeWidth="11" opacity=".5" />
        </g>
      </svg>
    </>
  );
}
