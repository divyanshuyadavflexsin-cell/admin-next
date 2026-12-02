"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/shared/ui/Avatar";
import { Input } from "@/shared/ui/Input";
import { Loader } from "@/shared/ui/Loader";
import { CHAT_KEY, fetchContacts } from "./api";
import { badgeCount, timeLabel } from "./chatLogic";
import { useChatLive } from "./liveStore";
import type { Contact } from "./types";

const TYPE_LABEL: Record<string, string> = {
  admin: "Admin",
  sub_admin: "Sub admin",
  vendor: "Vendor",
  staff: "Staff",
};

/** The people the user may write to: a search box, then each person with their unread count and last message time. */
export function ContactList({ onPick }: { onPick: (contact: Contact) => void }) {
  const connected = useChatLive((s) => s.connected);
  const [typed, setTyped] = useState("");
  const [keyword, setKeyword] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(typed.trim()), 400);
    return () => clearTimeout(timer);
  }, [typed]);

  const contacts = useQuery({
    queryKey: [CHAT_KEY, "contacts", keyword],
    queryFn: ({ signal }) => fetchContacts(keyword, signal),
    refetchInterval: connected ? 60_000 : 15_000, // new messages from others show up as a badge
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative border-b border-border p-3">
        <Search
          className="pointer-events-none absolute left-6 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <Input
          type="search"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="Search..."
          aria-label="Search people"
          className="pl-9"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {contacts.isPending ? (
          <Loader />
        ) : contacts.isError ? (
          <p role="alert" className="p-4 text-danger">
            The list could not be loaded.{" "}
            <button type="button" className="underline" onClick={() => void contacts.refetch()}>
              Try again
            </button>
          </p>
        ) : contacts.data.records.length === 0 ? (
          <p className="p-6 text-center text-muted">No users found</p>
        ) : (
          <ul>
            {contacts.data.records.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onPick(c)}
                  className="flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-none"
                >
                  <Avatar src={null} className="size-10" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span
                        className={
                          c.unread_count > 0 ? "truncate font-semibold" : "truncate font-medium"
                        }
                      >
                        {c.name}
                      </span>
                      <span className="shrink-0 rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted">
                        {TYPE_LABEL[c.user_type] ?? c.user_type}
                      </span>
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {c.email}
                      {c.vendor_name ? ` · Vendor: ${c.vendor_name}` : ""}
                    </span>
                    {c.last_message_at && (
                      <span className="block text-xs text-muted">
                        {timeLabel(c.last_message_at)}
                      </span>
                    )}
                  </span>
                  {c.unread_count > 0 && (
                    <span
                      className="inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-semibold text-white"
                      aria-label={`${c.unread_count} unread`}
                    >
                      {badgeCount(c.unread_count)}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
        {contacts.data && contacts.data.total > contacts.data.records.length && (
          <p className="p-3 text-center text-xs text-muted">
            Showing the first {contacts.data.records.length} of {contacts.data.total} people. Search
            to find others.
          </p>
        )}
      </div>
    </div>
  );
}
