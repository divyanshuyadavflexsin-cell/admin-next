"use client";

import { useState } from "react";
import { useApiMutation } from "@/shared/hooks/useApiMutation";
import { useConfirm } from "@/shared/confirm/ConfirmProvider";
import { notify } from "@/shared/notify/notifier";
import { Button } from "@/shared/ui/Button";
import { Textarea } from "@/shared/ui/Textarea";
import { addVendorComment, APPLICATION_KEY, setCommentStatus, VENDORS_KEY } from "../api";
import { COMMENT_STATUS } from "../comments";
import type { ReviewComment } from "../types";

/** The comments on one part of the application, a form to add one, and a status the reviewer can move each through. */
export function CommentsPanel({
  vendorId,
  type,
  comments,
  canEdit,
}: {
  vendorId: number;
  type: string;
  comments: ReviewComment[];
  canEdit: boolean;
}) {
  const confirm = useConfirm();
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const refresh = [[VENDORS_KEY, APPLICATION_KEY, vendorId]];
  const add = useApiMutation({ run: addVendorComment, refresh, onDone: () => setText("") });
  const save = useApiMutation({ run: setCommentStatus, refresh });

  async function saveStatus(c: ReviewComment) {
    const yes = await confirm({
      title: "Are you sure?",
      text: "Do you want to update the status of this comment?",
      confirmText: "Yes, update it!",
    });
    if (yes) save.mutate({ id: c.id, status: chosen[c.id] ?? c.status });
  }

  return (
    <div className="space-y-4">
      <div className="max-h-96 space-y-4 overflow-y-auto pr-1">
        {comments.length === 0 && <p className="text-muted">No comments yet.</p>}
        {comments.map((c) => {
          const status = chosen[c.id] ?? c.status;
          const current = COMMENT_STATUS.find((s) => s.value === c.status);
          return (
            <article key={c.id} className="rounded-md border border-border p-3">
              <p className="font-semibold">
                {c.commented_by.first_name} {c.commented_by.last_name}
              </p>
              <p className="text-xs text-muted">{c.created_at}</p>
              <p className="mt-2 whitespace-pre-wrap break-words">{c.comment}</p>
              <p className="mt-2 text-sm font-semibold">
                Status:{" "}
                <span className={current?.tone ?? "text-danger"}>
                  {current?.label ?? "Unknown"}
                </span>
              </p>
              {canEdit && (
                <fieldset className="mt-2 space-y-1">
                  <legend className="sr-only">Status of this comment</legend>
                  {COMMENT_STATUS.map((s) => (
                    <label key={s.value} className="flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name={`status-${c.id}`}
                        checked={status === s.value}
                        onChange={() => setChosen((prev) => ({ ...prev, [c.id]: s.value }))}
                      />
                      {s.label}
                    </label>
                  ))}
                  <Button
                    size="sm"
                    className="mt-2"
                    disabled={status === c.status || save.isPending}
                    onClick={() => saveStatus(c)}
                  >
                    Save Status
                  </Button>
                </fieldset>
              )}
            </article>
          );
        })}
      </div>
      {canEdit && (
        <div>
          <h3 className="mb-2 font-semibold">Add a New Comment</h3>
          <Textarea
            aria-label="New comment"
            placeholder="Enter your comment..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            className="mt-2"
            disabled={add.isPending}
            onClick={() =>
              text.trim()
                ? add.mutate({ id: vendorId, type, comment: text })
                : notify.error("Please enter a comment.")
            }
          >
            Add Comment
          </Button>
        </div>
      )}
    </div>
  );
}
