"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, X } from "lucide-react";
import { useState } from "react";
import { CHAT_KEY } from "./api";
import { ContactList } from "./ContactList";
import { ConversationView } from "./ConversationView";
import type { Contact } from "./types";

/** The chat window that slides in from the right: the people to write to, then the conversation with the one picked. */
export function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [contact, setContact] = useState<Contact | null>(null);

  function back() {
    setContact(null);
    void queryClient.invalidateQueries({ queryKey: [CHAT_KEY, "contacts"] }); // the list shows what changed
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setContact(null);
          void queryClient.invalidateQueries({ queryKey: [CHAT_KEY, "unread"] });
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-surface shadow-pop outline-none"
        >
          <header className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-3">
            {contact && (
              <button
                type="button"
                onClick={back}
                aria-label="Back to the list"
                className="rounded-md p-1 text-muted hover:bg-surface-muted hover:text-foreground"
              >
                <ArrowLeft className="size-5" aria-hidden />
              </button>
            )}
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-lg font-semibold text-heading">
                {contact ? contact.name : "Chat"}
              </Dialog.Title>
              {contact && <p className="truncate text-xs text-muted">{contact.email}</p>}
            </div>
            <Dialog.Close
              aria-label="Close chat"
              className="rounded-md p-1 text-muted hover:bg-surface-muted hover:text-foreground"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </header>
          {contact ? (
            <ConversationView key={contact.id} contact={contact} />
          ) : (
            <ContactList onPick={setContact} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
