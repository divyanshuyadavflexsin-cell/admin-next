import { Check } from "lucide-react";
import { cn } from "@/shared/utils/cn";

/**
 * Step indicator for multi-step forms (replaces the `angular-archwizard` header). It only shows progress
 * and lets the user go back to earlier steps. The form logic stays in the form.
 */
export function Stepper({
  steps,
  current,
  errorSteps = [],
  onStepClick,
}: {
  steps: string[];
  /** Zero-based index of the step being edited. */
  current: number;
  /** Steps whose form has errors (Angular jumped back to them on a failed submit). */
  errorSteps?: number[];
  /** Called when an earlier or errored step is clicked. */
  onStepClick?: (index: number) => void;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {steps.map((label, i) => {
        const state = errorSteps.includes(i)
          ? "error"
          : i < current
            ? "done"
            : i === current
              ? "current"
              : "todo";
        const clickable = onStepClick && (i < current || state === "error");
        const content = (
          <>
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                state === "done" && "bg-success text-white",
                state === "current" && "bg-primary text-primary-foreground",
                state === "error" && "bg-danger text-white",
                state === "todo" && "bg-surface-muted text-muted",
              )}
            >
              {state === "done" ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <span
              className={cn(
                "text-sm",
                state === "current" ? "font-semibold text-heading" : "text-muted",
              )}
            >
              {label}
            </span>
          </>
        );
        return (
          <li
            key={label}
            aria-current={state === "current" ? "step" : undefined}
            className="flex items-center gap-2"
          >
            {i > 0 && <span className="hidden h-px w-6 bg-border sm:block" aria-hidden />}
            {clickable ? (
              <button
                type="button"
                onClick={() => onStepClick(i)}
                className="flex items-center gap-2 rounded-md hover:bg-surface-muted"
              >
                {content}
                {state === "error" && <span className="sr-only">has errors</span>}
              </button>
            ) : (
              <div className="flex items-center gap-2">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
