"use client";
import IconCube from "@tabler/icons-react/icons/IconCube";
import IconLayersIntersect from "@tabler/icons-react/icons/IconLayersIntersect";
import IconTopologyRing3 from "@tabler/icons-react/icons/IconTopologyRing3";
import IconTransfer from "@tabler/icons-react/icons/IconTransfer";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { AppIcon } from "@/components/ui/icon";
import { Choices, Lab } from "../controls";
import { SaltModel } from "../registry";
import { LatticeDiagram } from "./LatticeDiagram";
import type { Formula } from "./MoleculeScene";

const MoleculeScene = dynamic(() => import("./MoleculeScene"), { ssr: false });
const modes = ["Ionic transfer", "Covalent sharing"] as const;
const angles = { Front: [0, 0], Top: [0.95, 0], Angled: [0.4, -0.55] } as const;
const centres = [
  [150, 60],
  [245, 135],
  [150, 211],
  [55, 135],
] as const;
type View = keyof typeof angles;
function DotCross({ formula, links }: { formula: Formula; links: number }) {
  const oxygen = formula === "H₂O";
  const directions = oxygen
    ? [
        [78, 186],
        [222, 186],
      ]
    : centres;
  return (
    <svg
      className="bond-svg"
      role="img"
      aria-label={`${formula} outer electron diagram; ${links} shared pairs${oxygen ? ", two oxygen lone pairs in the finished diagram" : ""}.`}
      viewBox="0 0 300 255"
    >
      <title>Dot-and-cross model</title>
      <circle cx="150" cy="132" r="44" fill="#e6f3f3" stroke="#729c95" />
      <text x="150" y="138" textAnchor="middle" fill="#17312d" fontSize="23">
        {oxygen ? "O" : "C"}
      </text>
      {oxygen &&
        [
          [127, 100],
          [138, 94],
          [161, 94],
          [172, 100],
        ].map(([x, y]) => (
          <circle cx={x} cy={y} r="3.4" key={x} fill="#0e6b6b" />
        ))}
      {directions.map(([x, y], i) => {
        const cx = (150 + x) / 2,
          cy = (132 + y) / 2;
        return (
          <g key={x + y}>
            <circle cx={x} cy={y} r="29" fill="#faf0da" stroke="#b6945f" />
            <text
              x={x}
              y={y + 6}
              textAnchor="middle"
              fontSize="19"
              fill="#583c13"
            >
              H
            </text>
            {i < links ? (
              <>
                <rect
                  x={cx - 16}
                  y={cy - 11}
                  width="32"
                  height="22"
                  rx="11"
                  fill="white"
                  stroke="#729c95"
                />
                <circle cx={cx - 6} cy={cy} r="3.2" fill="#0e6b6b" />
                <text
                  x={cx + 6}
                  y={cy + 5}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fill="#6a4d22"
                >
                  ×
                </text>
              </>
            ) : (
              <>
                <circle
                  cx={cx + (150 - x) * 0.22}
                  cy={cy + (132 - y) * 0.22}
                  r="3.2"
                  fill="#0e6b6b"
                />
                <text
                  x={cx + (x - 150) * 0.29}
                  y={cy + (y - 132) * 0.29 + 4}
                  textAnchor="middle"
                  fontSize="14"
                  fill="#6a4d22"
                >
                  ×
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
export default function BondingSimulator() {
  const [mode, setMode] = useState<(typeof modes)[number]>(modes[0]);
  const [transferred, setTransferred] = useState(false),
    [zoom, setZoom] = useState(false),
    [formula, setFormula] = useState<Formula>("H₂O"),
    [links, setLinks] = useState(0);
  const [dimension, setDimension] = useState<"2D" | "3D" | "failed">("2D");
  const [view, setView] = useState<View>("Angled");
  const [status, setStatus] = useState("");
  const success = useCallback(
    () => setStatus("3D ready. Drag or choose a preset view."),
    [],
  );
  const failure = useCallback(() => {
    setDimension("failed");
    setStatus("3D unavailable. The 2D diagram is still usable.");
  }, []);
  const ionic = mode === "Ionic transfer",
    limit = formula === "H₂O" ? 2 : 4;
  function chooseMode(next: (typeof modes)[number]) {
    setMode(next);
    setDimension("2D");
    setStatus("");
  }
  const lattice = <LatticeDiagram />,
    dots = <DotCross formula={formula} links={links} />;
  return (
    <Lab title="Electron transfer and sharing" glyph={IconTopologyRing3}>
      <Choices
        label="Bonding model"
        values={modes}
        current={mode}
        onChange={chooseMode}
      />
      {ionic ? (
        <div className="lab-grid">
          <div className="lab-work">
            <p className="lab-equation">
              {transferred
                ? "Na⁺ (2, 8) + Cl⁻ (2, 8, 8)"
                : "Na (2, 8, 1) + Cl (2, 8, 7)"}
            </p>
            <button
              type="button"
              className="button primary"
              disabled={transferred}
              onClick={() => setTransferred(true)}
            >
              <AppIcon glyph={IconTransfer} size="small" /> Transfer one
              electron
            </button>
            <button
              type="button"
              className="button secondary"
              disabled={!transferred || zoom}
              onClick={() => setZoom(true)}
            >
              <AppIcon glyph={IconLayersIntersect} size="small" /> Zoom out to
              the lattice
            </button>
            {transferred && (
              <button
                type="button"
                className="button ghost"
                onClick={() => {
                  setZoom(false);
                  setTransferred(false);
                  setDimension("2D");
                  setStatus("");
                }}
              >
                Reset transfer
              </button>
            )}
            <p className="lab-note">
              {zoom
                ? "Alternating charges repeat in three dimensions. The 1:1 ratio gives NaCl."
                : transferred
                  ? "Sodium lost one electron. Chlorine gained it. Opposite charges attract."
                  : "Track one outer electron from sodium to chlorine."}
            </p>
          </div>
          <div className="lab-visual">
            {zoom ? (
              dimension === "3D" ? (
                <>
                  <SaltModel
                    aqueous={false}
                    angle={angles[view]}
                    scale={0.79}
                    fallback={lattice}
                    onReady={success}
                    onFailure={failure}
                  />
                  <p className="lab-note">Amber: Na⁺. Teal: Cl⁻.</p>
                </>
              ) : (
                lattice
              )
            ) : (
              <div className="transfer-visual">
                <div>{transferred ? "Na⁺" : "Na"}</div>
                <span
                  className={
                    transferred
                      ? "transfer-electron moved"
                      : "transfer-electron"
                  }
                >
                  e⁻
                </span>
                <div>{transferred ? "Cl⁻" : "Cl"}</div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <Choices
            label="Covalent molecule"
            values={["H₂O", "CH₄"] as const}
            current={formula}
            onChange={(value) => {
              setFormula(value);
              setLinks(0);
              setDimension("2D");
              setStatus("");
            }}
          />
          <div className="lab-grid">
            <div className="lab-work">
              <p>
                {formula === "H₂O"
                  ? "Oxygen contributes one electron to each O–H bond and keeps two lone pairs."
                  : "Carbon contributes one electron to each of four C–H bonds. Each hydrogen contributes one."}
              </p>
              <button
                type="button"
                className="button primary"
                disabled={links === limit}
                onClick={() => setLinks(links + 1)}
              >
                Add shared pair
              </button>
              {links > 0 && (
                <button
                  className="button ghost"
                  type="button"
                  onClick={() => {
                    setLinks(0);
                    setDimension("2D");
                  }}
                >
                  Reset shared pairs
                </button>
              )}
              <p className="lab-readout" aria-live="polite">
                {links} / {limit} shared pairs ·{" "}
                {formula === "H₂O" ? "Bent molecule" : "Tetrahedral molecule"}
              </p>
              <p className="lab-note">
                Dot: electron from the central atom. Cross: electron from
                hydrogen.
              </p>
            </div>
            <div className="lab-visual">
              {dimension === "3D" ? (
                <MoleculeScene
                  formula={formula}
                  links={links}
                  angle={angles[view]}
                  fallback={dots}
                  onReady={success}
                  onFailure={failure}
                />
              ) : (
                dots
              )}
            </div>
          </div>
        </>
      )}
      {((ionic && zoom) || (!ionic && links === limit)) && (
        <fieldset className="model-toolbar">
          <legend className="sr-only">Model display</legend>
          <button
            type="button"
            className="button secondary"
            onClick={() => {
              setDimension(dimension === "3D" ? "2D" : "3D");
              setStatus("");
            }}
          >
            <AppIcon
              glyph={dimension === "3D" ? IconLayersIntersect : IconCube}
              size="small"
            />
            {dimension === "3D"
              ? "Show 2D model"
              : dimension === "failed"
                ? "Retry 3D model"
                : "Open 3D model"}
          </button>
          {dimension === "3D" && (
            <Choices
              label="3D preset angle"
              current={view}
              values={["Front", "Top", "Angled"] as const}
              onChange={setView}
            />
          )}
        </fieldset>
      )}
      {status && (
        <p role="status" className="lab-note">
          {status}
        </p>
      )}
    </Lab>
  );
}
