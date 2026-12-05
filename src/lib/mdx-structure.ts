export type Ast = {
  type: string;
  name?: string;
  value?: string;
  depth?: number;
  ordered?: boolean;
  url?: string;
  alt?: string;
  position?: { start: { line: number } };
  attributes?: {
    type: string;
    name?: string;
    value?: string | { value: string } | null;
  }[];
  children?: Ast[];
};
export function properties(node: Ast) {
  return Object.fromEntries(
    (node.attributes ?? []).map((attribute) => {
      if (attribute.type !== "mdxJsxAttribute" || !attribute.name)
        throw new Error("Use named MDX props.");
      const { value } = attribute;
      return [
        attribute.name,
        value && typeof value === "object" ? JSON.parse(value.value) : value,
      ];
    }),
  );
}
export function* walk(node: Ast): Generator<Ast> {
  yield node;
  for (const child of node.children ?? []) yield* walk(child);
}
