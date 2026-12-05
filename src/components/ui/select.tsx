"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import IconCheck from "@tabler/icons-react/icons/IconCheck";
import IconChevronDown from "@tabler/icons-react/icons/IconChevronDown";
import IconChevronUp from "@tabler/icons-react/icons/IconChevronUp";
import type { ComponentProps } from "react";
import { AppIcon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { usePopupIsolation } from "./popup-isolation";

export function Select(props: ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

export function SelectValue(
  props: ComponentProps<typeof SelectPrimitive.Value>,
) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

export function SelectTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn("select-trigger", className)}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <AppIcon glyph={IconChevronDown} size="small" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({
  className,
  children,
  sideOffset = 5,
  align = "start",
  ...props
}: Omit<ComponentProps<typeof SelectPrimitive.Content>, "ref" | "forceMount">) {
  const contentRef = usePopupIsolation();
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={contentRef}
        data-slot="select-content"
        position="popper"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn("select-content", className)}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton data-slot="select-scroll-up-button">
          <AppIcon glyph={IconChevronUp} size="small" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="select-viewport">
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton data-slot="select-scroll-down-button">
          <AppIcon glyph={IconChevronDown} size="small" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn("select-item", className)}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator data-slot="select-item-indicator">
        <AppIcon glyph={IconCheck} size="small" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
