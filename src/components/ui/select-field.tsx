"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Option<T extends string> = { value: T; label: string };

export function SelectField<T extends string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  disabled,
  hideLabel,
  placeholder,
  invalid,
  descriptionId,
}: {
  label: string;
  options: readonly Option<T>[];
  value?: T | "";
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  hideLabel?: boolean;
  placeholder?: string;
  invalid?: boolean;
  descriptionId?: string;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  return (
    <div
      data-slot="field"
      className="select-field"
      data-invalid={invalid || undefined}
    >
      <Label
        id={labelId}
        htmlFor={id}
        className={hideLabel ? "sr-only" : undefined}
      >
        {label}
      </Label>
      <Select
        name={name}
        required={required}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          const option = options.find((item) => item.value === next);
          if (option) onValueChange?.(option.value);
        }}
      >
        <SelectTrigger
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={descriptionId}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent aria-labelledby={labelId}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
