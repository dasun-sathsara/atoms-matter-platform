import { chemicalExpression, typeset } from "@/lib/notation";

export function MathNotation({
  tex,
  label,
  display = false,
}: {
  tex: string;
  label: string;
  display?: boolean;
}) {
  const Tag = display ? "div" : "span";
  return (
    <Tag role="math" aria-label={label} className="math-notation">
      <span
        aria-hidden="true"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: KaTeX escapes trusted, validated repository notation.
        dangerouslySetInnerHTML={{ __html: typeset(tex, display) }}
      />
    </Tag>
  );
}

export function Chem({
  formula,
  ...props
}: Omit<Parameters<typeof MathNotation>[0], "tex"> & { formula: string }) {
  return <MathNotation tex={chemicalExpression(formula)} {...props} />;
}
