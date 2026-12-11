"use client";

import { type CSSProperties, useId, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { Button } from "@/components/ui/button";
import { widgetRegistry } from "@/components/widgets/generated";
import { figureSizes, narrowFigures } from "@/lib/figure-sizes";
import { airComparison } from "@/lib/particle-model";

export type Fallback = {
  fallbackTitle: string;
  fallbackAlt?: string;
  fallbackTask?: string;
  fallbackPlateAfterTable?: boolean;
  fallbackImage: string;
  fallbackSummary: string;
  fallbackTable: string[][];
  fallbackHeaders: string[];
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
export function AirComparison() {
  return (
    <div className="worksheet-comparison">
      <Diagram src={airComparison.image} alt={airComparison.alt} />
      <ComparisonTable
        id={useId()}
        title="Sealed air readings"
        headers={airComparison.headers}
        rows={airComparison.rows}
      />
    </div>
  );
}
export function Diagram({
  src,
  alt,
  className = "",
  caption,
}: {
  src: string;
  alt: string;
  className?: string;
  caption?: string;
}) {
  const [width, height] = figureSizes[src] ?? [520, 185];
  const stacked = narrowFigures.has(src)
    ? src.replace(/\.svg$/, ".sm.svg")
    : null;
  const [smallWidth, smallHeight] = (stacked && figureSizes[stacked]) || [];
  const image = (
    <picture
      className={`diagram ${className}`}
      style={
        smallWidth
          ? ({ "--stacked-width": `${smallWidth}px` } as CSSProperties)
          : undefined
      }
    >
      {stacked && (
        <source
          media="(max-width: 600px)"
          srcSet={stacked}
          width={smallWidth}
          height={smallHeight}
        />
      )}
      <img src={src} alt={alt} loading="lazy" width={width} height={height} />
    </picture>
  );
  return caption ? (
    <figure className="lesson-figure">
      {image}
      <figcaption>{caption}</figcaption>
    </figure>
  ) : (
    image
  );
}
function ComparisonTable({
  id,
  title,
  headers,
  rows,
  hideLast = false,
}: {
  id: string;
  title: string;
  headers: string[];
  rows: string[][];
  hideLast?: boolean;
}) {
  const visibleHeaders = hideLast ? headers.slice(0, -1) : headers;
  return (
    <div className="table-scroll">
      <table id={id}>
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            {visibleHeaders.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {(hideLast ? cells.slice(0, -1) : cells).map((cell, column) => (
                <td key={headers[column + 1]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function StaticModel({
  fallbackTitle,
  fallbackAlt,
  fallbackTask,
  fallbackPlateAfterTable,
  fallbackImage,
  fallbackSummary,
  fallbackTable,
  fallbackHeaders,
}: Fallback) {
  const tableId = useId();
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const result = fallbackHeaders.at(-1)?.toLowerCase();
  const plate = (
    <Diagram src={fallbackImage} alt={fallbackAlt ?? fallbackTitle} />
  );
  return (
    <div className="static-model">
      <h3>{fallbackTitle}</h3>
      <p>{fallbackSummary}</p>
      {!fallbackPlateAfterTable && plate}
      {fallbackTask && (
        <div className="worksheet-prompt">
          <p>{fallbackTask}</p>
          <Button
            type="button"
            variant="secondary"
            aria-expanded={comparisonOpen}
            aria-controls={tableId}
            onClick={() => setComparisonOpen((open) => !open)}
          >
            {comparisonOpen ? "Hide" : "Show"} {result}
          </Button>
        </div>
      )}
      <ComparisonTable
        id={tableId}
        title={fallbackTitle}
        headers={fallbackHeaders}
        rows={fallbackTable}
        hideLast={Boolean(fallbackTask) && !comparisonOpen}
      />
      {fallbackPlateAfterTable && plate}
    </div>
  );
}
export function InteractiveSlot({
  widgetId,
  title,
  height,
  instructions,
  ...fallback
}: Fallback & {
  widgetId: string;
  title: string;
  height: number;
  instructions?: string[];
}) {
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
      style={{ "--pending-lab-height": `${height}px` } as CSSProperties}
    >
      {instructions?.map((instruction) => (
        <p className="online-lab-instruction" key={instruction}>
          {instruction}
        </p>
      ))}
      <Widget />
    </section>
  );
}
