"use client";

import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useFieldControl } from "@/shared/forms/Field";
import { cn } from "@/shared/utils/cn";
import { matchesQuery, type ComboboxOption } from "./Combobox";

/** What the button shows: the "all" text when nothing is picked, the one label, or how many. */
export function selectionSummary(
  options: ComboboxOption[],
  values: string[],
  allLabel: string,
): string {
  if (values.length === 0) return allLabel;
  if (values.length === 1) return options.find((o) => o.value === values[0])?.label ?? allLabel;
  return `${values.length} selected`;
}

/**
 * A searchable list where several options can be ticked (the checkbox dropdowns of the Angular dashboard). Nothing
 * ticked means "all": the first row clears the choice. The list stays open while ticking, and opens in a portal.
 */
export function MultiSelect({
  options,
  values,
  onChange,
  allLabel = "All",
  searchPlaceholder = "Search...",
  emptyText = "Nothing found",
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  options: ComboboxOption[];
  values: string[];
  onChange: (values: string[]) => void;
  allLabel?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const field = useFieldControl();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const shown = useMemo(() => options.filter((o) => matchesQuery(o, query)), [options, query]);

  const toggle = (value: string) =>
    onChange(values.includes(value) ? values.filter((v) => v !== value) : [...values, value]);

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setQuery("");
      }}
    >
      <Popover.Trigger
        type="button"
        id={field.id}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-surface pl-3 pr-2 text-left text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50",
          className,
        )}
      >
        <span className={cn("truncate", values.length === 0 && "text-muted")}>
          {selectionSummary(options, values, allLabel)}
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-50 w-(--radix-popover-trigger-width) min-w-60 rounded-lg border border-border bg-surface text-foreground shadow-pop"
        >
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="size-4 shrink-0 text-muted" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 w-full bg-transparent outline-none placeholder:text-muted"
            />
          </div>
          <ul role="listbox" aria-multiselectable className="max-h-60 overflow-y-auto p-1">
            <Row checked={values.length === 0} label={allLabel} onClick={() => onChange([])} />
            {shown.map((option) => (
              <Row
                key={option.value}
                checked={values.includes(option.value)}
                label={option.label}
                hint={option.hint}
                onClick={() => toggle(option.value)}
              />
            ))}
            {shown.length === 0 && (
              <li className="px-3 py-4 text-center text-sm text-muted">{emptyText}</li>
            )}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Row({
  checked,
  label,
  hint,
  onClick,
}: {
  checked: boolean;
  label: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <li
      role="option"
      aria-selected={checked}
      onClick={onClick}
      className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-surface-muted"
    >
      <span
        aria-hidden
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded border",
          checked ? "border-primary bg-primary text-primary-foreground" : "border-input",
        )}
      >
        {checked && <Check className="size-3" />}
      </span>
      <span className="min-w-0">
        <span className="block truncate">{label}</span>
        {hint && <span className="block truncate text-xs text-muted">{hint}</span>}
      </span>
    </li>
  );
}
