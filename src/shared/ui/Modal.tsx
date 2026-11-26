"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/shared/utils/cn";

const SIZES = { sm: "max-w-sm", md: "max-w-lg", wide: "max-w-2xl", lg: "max-w-3xl" } as const;

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: keyof typeof SIZES;
  /** Buttons row, right aligned. */
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

/** The one dialog shell (replaces the MatDialog pop-ups). Focus trap, Escape and backdrop click come from Radix. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  footer,
  children,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content
          // The title labels the dialog. With no description, opt out of Radix's missing-description warning.
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-surface p-6 shadow-pop outline-none",
            SIZES[size],
          )}
        >
          <Dialog.Title className="pr-8 text-lg font-semibold text-heading">{title}</Dialog.Title>
          {description && (
            <Dialog.Description className="mt-1 text-muted">{description}</Dialog.Description>
          )}
          {children && <div className="mt-4">{children}</div>}
          {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
          <Dialog.Close
            aria-label="Close"
            className="absolute right-4 top-4 rounded-md p-1 text-muted hover:bg-surface-muted hover:text-foreground"
          >
            <X className="size-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
