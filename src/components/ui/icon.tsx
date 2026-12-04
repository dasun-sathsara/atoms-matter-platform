import type { TablerIcon } from "@tabler/icons-react";

const sizes = { small: 16, control: 18, feature: 22 } as const;

export function AppIcon({
  glyph: Glyph,
  size = "control",
  inline = false,
}: {
  glyph: TablerIcon;
  size?: keyof typeof sizes;
  inline?: boolean;
}) {
  return (
    <Glyph
      aria-hidden="true"
      focusable="false"
      className={inline ? "app-icon icon-inline" : "app-icon"}
      size={sizes[size]}
      stroke={1.8}
    />
  );
}
