import katex from "katex";
import "katex/contrib/mhchem";

export function typeset(tex: string, displayMode = false) {
  return katex.renderToString(tex, {
    displayMode,
    output: "htmlAndMathml",
    throwOnError: true,
    strict: "error",
    trust: false,
    maxExpand: 100,
  });
}

export function chemicalExpression(formula: string) {
  return `\\ce{${formula}}`;
}
