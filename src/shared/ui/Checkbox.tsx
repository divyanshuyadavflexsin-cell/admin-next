import { cn } from "@/shared/utils/cn";

/** Native checkbox with its label. Works with react-hook-form's `register`. */
export function Checkbox({
  label,
  className,
  ...props
}: { label: React.ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-2",
        props.disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input type="checkbox" className="size-4 rounded border-input accent-primary" {...props} />
      <span>{label}</span>
    </label>
  );
}
