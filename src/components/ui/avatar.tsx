"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Avatar({
  className,
  ...props
}: ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn("avatar", className)}
      aria-hidden="true"
      {...props}
    />
  );
}

export function AvatarFallback(
  props: ComponentProps<typeof AvatarPrimitive.Fallback>,
) {
  return <AvatarPrimitive.Fallback data-slot="avatar-fallback" {...props} />;
}
