import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Alert({
  className,
  role = "status",
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert"
      className={cn("notice", className)}
      role={role}
      {...props}
    />
  );
}
