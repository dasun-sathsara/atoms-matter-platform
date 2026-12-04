"use client";

import { useStaticMode } from "@/components/shell/preferences";
import { widgetOwners, widgetRegistry } from "@/components/widgets/generated";

export type Fallback = {
  fallbackTitle: string;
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
  fallbackImage,
  fallbackSummary,
  fallbackTable,
  fallbackHeaders,
}: Fallback) {
  return (
    <div className="static-model">
      <h3>{fallbackTitle}</h3>
      <Diagram src={fallbackImage} alt={fallbackTitle} />
      <p>{fallbackSummary}</p>
      <table>
        <caption className="sr-only">{fallbackTitle} comparison</caption>
        <thead>
          <tr>
            {fallbackHeaders.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {fallbackTable.map((row) => (
            <tr key={row[0]}>
              <th scope="row">{row[0]}</th>
              {row.slice(1).map((cell) => (
                <td key={cell}>{cell}</td>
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
  const owner = widgetOwners[widgetId];
  if (staticMode || !Widget)
    return (
      <section className="widget-slot" aria-label={title}>
        {!Widget && owner && (
          <p className="widget-note">Widget in progress (Owner: {owner})</p>
        )}
        <StaticModel {...fallback} />
      </section>
    );
  return (
    <section
      className="widget-slot"
      aria-label={title}
      style={{ minHeight: height }}
    >
      <Widget />
    </section>
  );
}
