"use client";

import { CircleCheck, CircleHelp, TriangleAlert } from "lucide-react";
import { createContext, useCallback, useContext, useState } from "react";
import { Button } from "@/shared/ui/Button";
import { Modal } from "@/shared/ui/Modal";

export interface ConfirmOptions {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  /** danger: red confirm (deletes). primary: neutral question. success: positive action. */
  tone?: "danger" | "primary" | "success";
}

/** Angular repeated this exact dialog in 9+ delete handlers. */
export const DELETE_CONFIRM: ConfirmOptions = {
  title: "Delete",
  text: "Are you sure you want to delete this?",
  confirmText: "Delete",
  tone: "danger",
};

type Confirm = (options: ConfirmOptions) => Promise<boolean>;
const ConfirmContext = createContext<Confirm | null>(null);

const TONES = {
  danger: { Icon: TriangleAlert, color: "text-danger", variant: "danger" },
  primary: { Icon: CircleHelp, color: "text-primary", variant: "primary" },
  success: { Icon: CircleCheck, color: "text-success", variant: "success" },
} as const;

/** Mount once near the root. Replaces `Swal.fire({ showCancelButton... }).then(result => ...)` (36 places). */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<{
    options: ConfirmOptions;
    resolve: (ok: boolean) => void;
  } | null>(null);

  const confirm = useCallback<Confirm>(
    (options) =>
      new Promise<boolean>((resolve) => {
        // A second request while one is open cancels the first.
        setPending((current) => {
          current?.resolve(false);
          return { options, resolve };
        });
      }),
    [],
  );

  const settle = (ok: boolean) => {
    pending?.resolve(ok);
    setPending(null);
  };

  const tone = TONES[pending?.options.tone ?? "primary"];
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={pending !== null}
        onOpenChange={(open) => !open && settle(false)}
        title={pending?.options.title ?? ""}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => settle(false)}>
              {pending?.options.cancelText ?? "Cancel"}
            </Button>
            <Button variant={tone.variant} onClick={() => settle(true)}>
              {pending?.options.confirmText ?? "OK"}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          <tone.Icon className={`mt-0.5 size-6 shrink-0 ${tone.color}`} aria-hidden />
          <p>{pending?.options.text}</p>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

/** `if (await confirm(DELETE_CONFIRM)) { ...delete... }` */
export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return confirm;
}
