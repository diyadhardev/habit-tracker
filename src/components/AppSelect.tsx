"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface AppSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  placeholder?: string;
  className?: string;
  /** Compact filter-bar size vs form field size */
  size?: "sm" | "md";
}

/**
 * Themed Radix Select dropdown — green + white visual style,
 * replaces native browser <select> everywhere in the app.
 */
export default function AppSelect({
  value,
  onValueChange,
  options,
  ariaLabel,
  placeholder = "Select…",
  className = "",
  size = "sm",
}: AppSelectProps) {
  const triggerSize =
    size === "md"
      ? "min-w-[10rem] px-3.5 py-2.5 text-sm"
      : "min-w-[8.5rem] px-3 py-2 text-xs";

  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={`
          inline-flex items-center justify-between gap-2 rounded-xl
          border border-emerald-200 bg-[#f6fcf8] font-semibold text-emerald-900
          outline-none transition
          hover:border-emerald-400 hover:bg-white
          focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/20
          data-[state=open]:border-emerald-500 data-[state=open]:bg-white data-[state=open]:ring-2 data-[state=open]:ring-emerald-500/20
          ${triggerSize}
          ${className}
        `}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="
            z-[70] max-h-72 min-w-[var(--radix-select-trigger-width)]
            overflow-hidden rounded-xl border border-emerald-200 bg-white
            shadow-xl shadow-emerald-900/10
            data-[state=open]:animate-in data-[state=closed]:animate-out
            data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0
            data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95
          "
        >
          <SelectPrimitive.ScrollUpButton className="flex items-center justify-center py-1 text-emerald-600">
            <ChevronUp className="h-4 w-4" />
          </SelectPrimitive.ScrollUpButton>

          <SelectPrimitive.Viewport className="p-1.5">
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                className="
                  relative flex cursor-pointer items-center rounded-lg
                  py-2 pr-8 pl-3 text-xs font-semibold text-emerald-900 outline-none
                  data-[highlighted]:bg-emerald-50 data-[highlighted]:text-emerald-950
                  data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white
                "
              >
                <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5 inline-flex items-center">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>

          <SelectPrimitive.ScrollDownButton className="flex items-center justify-center py-1 text-emerald-600">
            <ChevronDown className="h-4 w-4" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
