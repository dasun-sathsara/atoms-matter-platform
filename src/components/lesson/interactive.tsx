"use client";

import { useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { widgetRegistry } from "@/components/widgets/generated";

export type Fallback = {
  fallbackTitle: string;
  fallbackAlt?: string;
  fallbackTask?: string;
  fallbackImage: string;
  fallbackSummary: string;
  fallbackTable: string[][];
  fallbackHeaders: [string, string, string];
};
export const particleFallback: Fallback = {
  fallbackTitle: "Particle states",
  fallbackImage: "/images/particles.svg",
  fallbackSummary: "Water phases at normal atmospheric pressure.",
  fallbackHeaders: ["Phase", "Spacing", "Motion"],
  fallbackTable: [
    ["Solid", "Close together", "Vibrate near fixed positions"],
    ["Liquid", "Close together", "Slide past one another"],
    ["Gas", "Far apart", "Move freely in all directions"],
  ],
};
export function Diagram({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    // biome-ignore lint/performance/noImgElement: local SVG diagrams are already optimized.
    <img
      src={src}
      alt={alt}
      loading="lazy"
      width={520}
      height={185}
      className={`diagram ${className}`}
    />
  );
}
export function StaticModel({
  fallbackTitle,
  fallbackAlt,
  fallbackTask,
  fallbackImage,
  fallbackSummary,
  fallbackTable,
  fallbackHeaders,
}: Fallback) {
  const [comparisonOpen, setComparisonOpen] = useState(!fallbackTask);
  return (
    <div className="static-model">
      <h3>{fallbackTitle}</h3>
      <Diagram src={fallbackImage} alt={fallbackAlt ?? fallbackTitle} />
      <p>{fallbackSummary}</p>
      {fallbackTask && <p className="practice-callout">{fallbackTask}</p>}
      {fallbackTask && (
        <button
          type="button"
          className="button secondary"
          aria-expanded={comparisonOpen}
          onClick={() => setComparisonOpen((open) => !open)}
        >
          {comparisonOpen ? "Hide comparison column" : "Show comparison column"}
        </button>
      )}
      <table>
        <caption className="sr-only">{fallbackTitle} comparison</caption>
        <thead>
          <tr>
            {fallbackHeaders.map((label, column) => (
              <th
                key={label}
                scope="col"
                hidden={column === 2 && !comparisonOpen}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {fallbackTable.map((row) => (
            <tr key={row[0]}>
              <th scope="row">{row[0]}</th>
              {row.slice(1).map((cell, column) => (
                <td
                  key={fallbackHeaders[column + 1]}
                  hidden={column === 1 && !comparisonOpen}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function InteractiveSlot({
  widgetId,
  title,
  height,
  ...fallback
}: Fallback & { widgetId: string; title: string; height: number }) {
  const staticMode = useStaticMode();
  const Widget = widgetRegistry[widgetId as keyof typeof widgetRegistry];
  if (staticMode || !Widget)
    return (
      <section
        id="lesson-lab"
        tabIndex={-1}
        className="widget-slot"
        aria-label={title}
      >
        <StaticModel {...fallback} />
      </section>
    );
  return (
    <section
      id="lesson-lab"
      tabIndex={-1}
      className="widget-slot"
      aria-label={title}
      style={{ minHeight: height }}
    >
      <Widget />
    </section>
  );
}
