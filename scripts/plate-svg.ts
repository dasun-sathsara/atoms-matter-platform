import { writeFileSync } from "node:fs";

export const paper = "#f7f6f1";
export const chalk = "#e6eee8";
export const line = "#b2c7bc";
export const teal = "#245b50";
export const ink = "#1e3932";
export const muted = "#496359";

export function save(
  name: string,
  height: number,
  title: string,
  description: string,
  contents: string,
) {
  const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${title}</title>
  <desc id="desc">${description}</desc>
  <rect width="720" height="${height}" fill="${paper}"/>
  <g font-family="system-ui, sans-serif" fill="${ink}">
    ${contents.trim()}
  </g>
</svg>
`;
  writeFileSync(`public/images/${name}.svg`, image);
}
