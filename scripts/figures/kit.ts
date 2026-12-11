// Shared drawing kit for the lesson figures. Same parts as the site illustrations:
// flat fills, one ink outline, symbols written on the particle.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const opentype = require("opentype.js");

export const c = {
  ink: "#16143d",
  white: "#ffffff",
  paper: "#f6f6ff",
  mist: "#e7e9ff",
  tank: "#2b2f9e",
  sun: "#ffc933",
  coral: "#ff5d73",
  mint: "#2fcf98",
  orange: "#ffae2b",
  water: "#5fd0fa",
  lilac: "#c9a6ff",
  neutron: "#aeb6e8",
  glass: "#e4f6ff",
  copper: "#e8874a",
  mud: "#b9824f",
  steel: "#8d94c4",
  muted: "#55537a",
};
export const unit = ["", "#2b46d8", "#0a7556", "#6a25bd", "#bd2b45"];

type Weight = "r" | "b" | "x";
const fontFile = { r: "Medium", b: "SemiBold", x: "Bold" };
const fonts = Object.fromEntries(
  Object.entries(fontFile).map(([key, name]) => {
    const data = readFileSync(
      `node_modules/geist/dist/fonts/geist-sans/Geist-${name}.ttf`,
    );
    return [key, opentype.parse(new Uint8Array(data).buffer)];
  }),
);

// Labels are outlined so they render the same everywhere an <img> is used.
const glyphs = new Map<string, string>();

type TextOptions = {
  size?: number;
  weight?: Weight;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  max?: number;
};

/** `_{2}` sets a subscript and `^{2+}` a superscript. */
export function t(
  value: string,
  x: number,
  y: number,
  {
    size = 17,
    weight = "b",
    fill = c.ink,
    anchor = "middle",
    max,
  }: TextOptions = {},
) {
  const font = fonts[weight];
  const runs = [...value.matchAll(/([_^])\{([^}]*)\}|[^_^]+/g)].map((m) =>
    m[1]
      ? { text: m[2], scale: 0.66, dy: m[1] === "_" ? 0.2 : -0.4 }
      : { text: m[0], scale: 1, dy: 0 },
  );
  let pen = 0;
  const uses: string[] = [];
  for (const run of runs) {
    const px = size * run.scale;
    for (const glyph of font.stringToGlyphs(run.text)) {
      const id = `${weight}${glyph.index}`;
      if (!glyphs.has(id))
        glyphs.set(id, glyph.getPath(0, 0, 1000).toPathData(0));
      if (glyphs.get(id))
        uses.push(
          `<use href="#${id}" transform="translate(${n(pen)} ${n(run.dy * size)}) scale(${n(px / 1000, 5)})"/>`,
        );
      pen += (glyph.advanceWidth / font.unitsPerEm) * px;
    }
  }
  const fit = max && pen > max ? max / pen : 1;
  const left =
    x -
    (anchor === "middle" ? (pen * fit) / 2 : anchor === "end" ? pen * fit : 0);
  return `<g fill="${fill}" transform="translate(${n(left)} ${n(y)}) scale(${n(fit, 4)})">${uses.join("")}</g>`;
}

export const n = (value: number, places = 2) => Number(value.toFixed(places));

export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  rx = 0,
  stroke = 0,
) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${stroke ? ` stroke="${c.ink}" stroke-width="${stroke}"` : ""}/>`;
}

export function path(
  d: string,
  { fill = "none", stroke = c.ink, width = 3, dash = "" } = {},
) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
}

export function ball(
  x: number,
  y: number,
  r: number,
  fill: string,
  label = "",
  data = "",
) {
  const size = r * (label.length > 3 ? 0.78 : label.length > 1 ? 0.9 : 1.2);
  return `<g${data ? ` ${data}` : ""}><circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${fill}" stroke="${c.ink}" stroke-width="${r < 8 ? 2 : 2.8}"/>
<ellipse cx="${n(x - r * 0.34)}" cy="${n(y - r * 0.46)}" rx="${n(r * 0.28)}" ry="${n(r * 0.17)}" fill="#fff" opacity="0.7" transform="rotate(-30 ${n(x - r * 0.34)} ${n(y - r * 0.46)})"/>
${label ? t(label, x, y + size * 0.35, { size, weight: "x" }) : ""}</g>`;
}

export const sodium = (x: number, y: number, r: number, label = "+") =>
  ball(x, y, r, c.orange, label, 'data-ion="Na+"');
export const chloride = (x: number, y: number, r: number, label = "−") =>
  ball(x, y, r, c.mint, label, 'data-ion="Cl-"');

export function water(x: number, y: number, s = 1, turn = 0) {
  return `<g data-molecule="H2O" transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${s})">
${ball(-12, 9, 8, c.white)}${ball(12, 9, 8, c.white)}${ball(0, -2, 13, c.coral)}</g>`;
}

export function arrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = c.ink,
  width = 3.5,
) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = (turn: number) =>
    `${n(x2 - Math.cos(a + turn) * 11)} ${n(y2 - Math.sin(a + turn) * 11)}`;
  return path(
    `M${x1} ${y1}L${x2} ${y2}M${head(0.6)}L${x2} ${y2}L${head(-0.6)}`,
    { stroke: color, width },
  );
}

export function pill(
  label: string,
  x: number,
  y: number,
  fill = c.sun,
  size = 16,
  w = 0,
) {
  const width = w || label.length * size * 0.58 + 24;
  return `${rect(x - width / 2, y - size, width, size * 1.9, fill, size * 0.95, 2.5)}${t(label, x, y + size * 0.33, { size, weight: "x", max: width - 14 })}`;
}

export type Panel = {
  w: number;
  h: number;
  title?: string;
  tag?: string;
  tagFill?: string;
  color: string;
  fill?: string;
  data?: string;
  body: string;
};

/** A framed panel with a title band. Body coordinates start below the band. */
function card(p: Panel, x: number, y: number) {
  const id = `clip${x}-${y}`;
  const band = p.title ? 48 : 0;
  const tagWidth = p.tag ? p.tag.length * 9 + 22 : 0;
  return `<g transform="translate(${x} ${y})"${p.data ? ` ${p.data}` : ""}>
<clipPath id="${id}"><rect x="2" y="2" width="${p.w - 4}" height="${p.h - 4}" rx="18"/></clipPath>
${rect(2, 2, p.w - 4, p.h - 4, p.fill ?? c.paper, 18)}
<g clip-path="url(#${id})">${
    p.title
      ? `${rect(0, 0, p.w, band, p.color)}${path(`M0 ${band}H${p.w}`)}${t(
          p.title,
          18,
          31,
          {
            size: 19,
            weight: "x",
            fill: c.white,
            anchor: "start",
            max: p.w - 32 - (tagWidth ? tagWidth + 8 : 0),
          },
        )}${p.tag ? pill(p.tag, p.w - 14 - tagWidth / 2, 25, p.tagFill, 14, tagWidth) : ""}`
      : ""
  }<g transform="translate(0 ${band})">${p.body}</g></g>
<rect x="2" y="2" width="${p.w - 4}" height="${p.h - 4}" rx="18" fill="none" stroke="${c.ink}" stroke-width="3.5"/></g>`;
}

export const sizes: Record<string, [number, number]> = {};
export const narrow: string[] = [];

export function write(
  file: string,
  width: number,
  height: number,
  body: () => string,
) {
  glyphs.clear();
  const content = body();
  const defs = [...glyphs]
    .filter(([, d]) => d)
    .map(([id, d]) => `<path id="${id}" d="${d}"/>`)
    .join("");
  writeFileSync(
    `public${file}`,
    `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs}</defs>${content}</svg>\n`,
  );
  sizes[file] = [width, height];
}

const gap = 14;

/**
 * Lays panels out in a row (or `columns` wide) and, when there is more than one,
 * writes a stacked copy for narrow screens. Panels are built lazily so each file
 * collects its own glyphs.
 */
export function figure(
  name: string,
  panels: () => Panel[],
  columns?: number,
  folder = "/images",
) {
  const lay = (cols: number) => {
    const list = panels();
    const w = list[0].w;
    const h = Math.max(...list.map((p) => p.h));
    const rows = Math.ceil(list.length / cols);
    return {
      width: cols * w + (cols - 1) * gap,
      height: rows * h + (rows - 1) * gap,
      body: list
        .map((p, i) =>
          card(
            { ...p, h },
            (i % cols) * (w + gap),
            Math.floor(i / cols) * (h + gap),
          ),
        )
        .join("\n"),
    };
  };
  const draw = (file: string, cols: () => number) => {
    glyphs.clear();
    const { width, height, body } = lay(cols());
    const defs = [...glyphs]
      .filter(([, d]) => d)
      .map(([id, d]) => `<path id="${id}" d="${d}"/>`)
      .join("");
    writeFileSync(
      `public${file}`,
      `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs}</defs>${body}</svg>\n`,
    );
    sizes[file] = [width, height];
  };
  const count = panels().length;
  draw(`${folder}/${name}.svg`, () => columns ?? count);
  if (count > 1) {
    const stacked = panels()[0].w < 200 ? 2 : 1;
    draw(`${folder}/${name}.sm.svg`, () => stacked);
    narrow.push(`${folder}/${name}.svg`);
  }
}

/** One drawing with separate wide and narrow compositions. */
export function responsive(
  name: string,
  wide: [number, number, () => string],
  small: [number, number, () => string],
) {
  write(`/images/${name}.svg`, ...wide);
  write(`/images/${name}.sm.svg`, ...small);
  narrow.push(`/images/${name}.svg`);
}
