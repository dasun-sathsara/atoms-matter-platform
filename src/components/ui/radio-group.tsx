"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { type ComponentProps, useId } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function RadioGroup({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("radio-group", className)}
      {...props}
    />
  );
}

function RadioGroupItem({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn("radio-group-item", className)}
      {...props}
    >
      <RadioGroupPrimitive.Indicator data-slot="radio-group-indicator" />
    </RadioGroupPrimitive.Item>
  );
}

export function RadioOptions({
  label,
  options,
  selected,
  onSelect,
  locked = false,
  name,
}: {
  label: string;
  options: readonly string[];
  selected?: number | null;
  onSelect: (index: number) => void;
  locked?: boolean;
  name?: string;
}) {
  const id = useId();
  return (
    <RadioGroup
      name={name}
      aria-label={label}
      className="question-options"
      orientation="vertical"
      value={selected == null ? "" : String(selected)}
      onValueChange={(value) => onSelect(Number(value))}
    >
      {options.map((option, index) => {
        const itemId = `${id}-${index}`;
        return (
          <Label key={option} htmlFor={itemId}>
            <RadioGroupItem
              id={itemId}
              value={String(index)}
              disabled={locked && selected !== index}
            />
            {option}
          </Label>
        );
      })}
    </RadioGroup>
  );
}
