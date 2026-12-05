"use client";
import * as Radix from "@radix-ui/react-dropdown-menu";
import type { ComponentProps } from "react";

export const DropdownMenu = Radix.Root;
export const DropdownMenuTrigger = Radix.Trigger;
export const DropdownMenuLabel = Radix.Label;
export const DropdownMenuSeparator = Radix.Separator;
export const DropdownMenuItem = Radix.Item;
export function DropdownMenuContent(
  props: ComponentProps<typeof Radix.Content>,
) {
  return (
    <Radix.Portal>
      <Radix.Content
        data-slot="dropdown-menu-content"
        sideOffset={8}
        {...props}
      />
    </Radix.Portal>
  );
}
