import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = cva("", {
  variants: {
    variant: {
      primary: "button primary",
      secondary: "button secondary",
      ghost: "button ghost",
      destructive: "button danger",
      icon: "icon-button",
      bare: "",
    },
  },
  defaultVariants: { variant: "secondary" },
});

export function Button({
  className,
  variant,
  asChild = false,
  type,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof variants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      data-slot="button"
      className={cn(variants({ variant }), className)}
      type={asChild ? undefined : (type ?? "button")}
      {...props}
    />
  );
}
