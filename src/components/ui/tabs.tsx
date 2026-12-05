"use client";

import * as Radix from "@radix-ui/react-tabs";
import type { ComponentProps } from "react";

export function Tabs(props: ComponentProps<typeof Radix.Root>) {
  return <Radix.Root data-slot="tabs" {...props} />;
}
export function TabsList(props: ComponentProps<typeof Radix.List>) {
  return <Radix.List data-slot="tabs-list" {...props} />;
}
export function TabsTrigger(props: ComponentProps<typeof Radix.Trigger>) {
  return <Radix.Trigger data-slot="tabs-trigger" {...props} />;
}
export function TabsContent(props: ComponentProps<typeof Radix.Content>) {
  return <Radix.Content data-slot="tabs-content" {...props} />;
}
