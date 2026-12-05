"use client";

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import IconChevronRight from "@tabler/icons-react/icons/IconChevronRight";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";

export function Disclosure({
  label,
  children,
  ...props
}: ComponentProps<typeof CollapsiblePrimitive.Root> & { label: string }) {
  return (
    <CollapsiblePrimitive.Root data-slot="collapsible" {...props}>
      <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" asChild>
        <Button variant="bare" className="disclosure-trigger">
          <AppIcon glyph={IconChevronRight} size="small" inline />
          {label}
        </Button>
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Content data-slot="collapsible-content">
        {children}
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  );
}
