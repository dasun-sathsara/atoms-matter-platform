"use client";

import { useStaticMode } from "@/components/shell/preferences";
import { widgets } from "@/components/widgets/manifest";
import { widgetRegistry } from "@/components/widgets/registry";

export type Fallback = {
  fallbackTitle: string;
  fallbackImage: string;
  fallbackSummary: string;
  fallbackTable: string[][];
};
export const particleFallback = {
  fallbackTitle: "Particle states",
  fallbackImage: "/images/particles.svg",
  fallbackSummary:
    "Heating changes particle motion. In a sealed syringe, compressing a gas reduces the gaps. Particle count and diameter stay the same.",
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
}: Fallback) {
  return (
    <div className="static-model">
      <h3>{fallbackTitle}</h3>
      <Diagram src={fallbackImage} alt={fallbackTitle} />
      <p>{fallbackSummary}</p>
      <table>
        <caption className="sr-only">{fallbackTitle} comparison</caption>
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
  const info = widgets[widgetId as keyof typeof widgets];
  if (staticMode || !Widget)
    return (
      <section className="widget-slot" aria-label={title}>
        {!Widget && info && (
          <p className="widget-note">
            Widget in progress (Owner: {info.owner})
          </p>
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
