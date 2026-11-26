"use client";

import { useFieldControl } from "@/shared/forms/Field";
import { cn } from "@/shared/utils/cn";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  const field = useFieldControl();
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border border-input bg-surface px-3 text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring disabled:opacity-50 aria-[invalid=true]:border-danger",
        className,
      )}
      {...field}
      {...props}
    />
  );
}
