import { toast } from "sonner";

/** What features depend on. The toast library is an implementation detail (Dependency Inversion). */
export interface Notifier {
  success(message: unknown): void;
  error(message: unknown): void;
  info(message: unknown): void;
}

/** Errors stay longer than the 3s default so they can be read. */
const ERROR_DURATION_MS = 6000;

export const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

/**
 * Turns whatever a call site has (an ApiError, a backend error body, a string, undefined) into text.
 * Angular passed `err.message` straight to the snackbar, which showed a blank toast when it was
 * missing. This removes the 20+ copies of that line's edge cases.
 */
export function errorMessage(error: unknown, fallback: string = DEFAULT_ERROR_MESSAGE): string {
  const message =
    error instanceof Error || (typeof error === "object" && error !== null)
      ? (error as { message?: unknown }).message
      : error;
  return toText(message) ?? fallback;
}

function toText(value: unknown): string | null {
  if (typeof value === "string") return value.trim() || null;
  if (Array.isArray(value)) return value.map(toText).filter(Boolean).join(" ") || null;
  return null;
}

type ToastFns = Pick<typeof toast, "success" | "error" | "info">;

export function createNotifier(toasts: ToastFns): Notifier {
  return {
    success: (message) => void toasts.success(toText(message) ?? "Done."),
    error: (message) => void toasts.error(errorMessage(message), { duration: ERROR_DURATION_MS }),
    info: (message) => void toasts.info(toText(message) ?? ""),
  };
}

/** Replaces Angular `SnackbarService.notify(msg, 1 | 2)`. Works inside and outside React. */
export const notify: Notifier = createNotifier(toast);
