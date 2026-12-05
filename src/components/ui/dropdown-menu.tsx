"use client";
import * as Radix from "@radix-ui/react-dropdown-menu";
import type { ComponentProps } from "react";
import { usePopupIsolation } from "./popup-isolation";

export function DropdownMenu(props: ComponentProps<typeof Radix.Root>) {
  return <Radix.Root data-slot="dropdown-menu" {...props} />;
}
export function DropdownMenuTrigger(
  props: ComponentProps<typeof Radix.Trigger>,
) {
  return <Radix.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}
export function DropdownMenuLabel(props: ComponentProps<typeof Radix.Label>) {
  return <Radix.Label data-slot="dropdown-menu-label" {...props} />;
}
export function DropdownMenuSeparator(
  props: ComponentProps<typeof Radix.Separator>,
) {
  return <Radix.Separator data-slot="dropdown-menu-separator" {...props} />;
}
export function DropdownMenuItem(props: ComponentProps<typeof Radix.Item>) {
  return <Radix.Item data-slot="dropdown-menu-item" {...props} />;
}
export function DropdownMenuContent(
  props: Omit<ComponentProps<typeof Radix.Content>, "ref" | "forceMount">,
) {
  const contentRef = usePopupIsolation();
  return (
    <Radix.Portal>
      <Radix.Content
        ref={contentRef}
        data-slot="dropdown-menu-content"
        sideOffset={8}
        {...props}
      />
    </Radix.Portal>
  );
}
