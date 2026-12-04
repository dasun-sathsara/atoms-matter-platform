import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function getWidgetEntries(root = process.cwd()) {
  const folder = join(root, "src/components/widgets");
  const entries = new Map();
  for (const dir of readdirSync(folder)
    .filter((name) => /^unit-[1-4]$/.test(name))
    .sort()) {
    const manifest = JSON.parse(
      readFileSync(join(folder, dir, "widgets.json"), "utf8"),
    );
    if (!manifest.owner || !Array.isArray(manifest.widgets))
      throw Error(`Invalid widget manifest in ${dir}`);
    for (const entry of manifest.widgets) {
      if (!/^[a-z][a-z0-9-]*$/.test(entry.id) || entries.has(entry.id))
        throw Error(`Invalid or duplicate widget ID in ${dir}: ${entry.id}`);
      if (
        entry.component !== null &&
        (!/^[A-Z][A-Za-z0-9]*$/.test(entry.component) ||
          !existsSync(join(folder, dir, `${entry.component}.tsx`)))
      )
        throw Error(`Missing widget component in ${dir}: ${entry.component}`);
      entries.set(entry.id, {
        id: entry.id,
        owner: manifest.owner,
        unit: Number(dir.slice(-1)),
        path: entry.component ? `./${dir}/${entry.component}` : null,
      });
    }
  }
  return [...entries.values()];
}
export function generateWidgetRegistry(root = process.cwd()) {
  const entries = getWidgetEntries(root);
  const path = join(root, "src/components/widgets/generated.tsx");
  const output = [
    '"use client";',
    'import dynamic from "next/dynamic";',
    'import type { ComponentType } from "react";',
    'const Loading = () => <p className="model-loading" role="status">Loading model…</p>;',
    "export const widgetRegistry: Record<string, ComponentType | undefined> = {",
    ...entries
      .filter((entry) => entry.path)
      .map(
        (entry) =>
          `  "${entry.id}": dynamic(() => import("${entry.path}"), { ssr: false, loading: Loading }),`,
      ),
    "};",
    "export const widgetOwners: Record<string, string> = " +
      JSON.stringify(
        Object.fromEntries(entries.map((entry) => [entry.id, entry.owner])),
      ) +
      ";",
    "",
  ].join("\n");
  if (!existsSync(path) || readFileSync(path, "utf8") !== output)
    writeFileSync(path, output);
}
