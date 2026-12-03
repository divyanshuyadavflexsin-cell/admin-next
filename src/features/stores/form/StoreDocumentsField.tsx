"use client";

import { FileUp, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Field } from "@/shared/forms/Field";
import { NativeSelect } from "@/shared/ui/NativeSelect";
import { useConfirm } from "@/shared/confirm/ConfirmProvider";
import { notify } from "@/shared/notify/notifier";
import { Button } from "@/shared/ui/Button";
import { Spinner } from "@/shared/ui/Loader";
import type { StoreDocumentFile } from "../types";
import { deleteStoreDocument, uploadStoreDocument } from "./storeFormApi";
import { DOCUMENT_KINDS, type StoreFormValues } from "./storeForm";

const ACCEPT = ".jpg,.jpeg,.png,.tif,.tiff,.pdf,.doc,.docx";
const MAX_MB = 10;
/** The two papers India accepts as the store's identity document. */
export const IDENTITY_TYPES = ["Aadhar", "Voter card"] as const;

/** One paper of the store (statement, certificate, licence, bill): the files uploaded so far, and an upload button. */
export function DocumentRow({
  kind,
  label,
  required,
  incrementId,
  files,
  onChange,
  single = false,
}: {
  /** What the server stores the paper as ("license", "Aadhar"...). */
  kind: string;
  label: string;
  required: boolean;
  /** One file only: the upload button is hidden once there is one (India's identity paper). */
  single?: boolean;
  incrementId: string;
  files: StoreDocumentFile[];
  onChange: (files: StoreDocumentFile[]) => void;
}) {
  const confirm = useConfirm();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(list: FileList | null) {
    const chosen = Array.from(list ?? []);
    if (input.current) input.current.value = "";
    setBusy(true);
    let next = files;
    for (const file of chosen) {
      if (file.size > MAX_MB * 1024 * 1024) {
        notify.toast.error(`${file.name} is larger than ${MAX_MB}MB`);
        continue;
      }
      try {
        next = [...next, await uploadStoreDocument(file, incrementId, kind)];
        onChange(next);
      } catch (error) {
        notify.toast.error(error);
      }
    }
    setBusy(false);
  }

  async function remove(file: StoreDocumentFile) {
    if (
      !(await confirm({ title: "Delete file", text: "Delete this file?", confirmText: "Delete" }))
    )
      return;
    try {
      await deleteStoreDocument(file.id);
      onChange(files.filter((f) => f.id !== file.id));
    } catch (error) {
      notify.toast.error(error);
    }
  }

  return (
    <div className="space-y-2 rounded-md border border-border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          {label}
          {required && <span className="text-danger"> *</span>}
        </span>
        {!(single && files.length >= 1) && (
          <Button
            type="button"
            size="sm"
            variant="outline-primary"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            {busy ? <Spinner /> : <FileUp className="size-4" aria-hidden />} Upload
          </Button>
        )}
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          multiple={!single}
          hidden
          aria-label={`Upload ${label}`}
          onChange={(e) => void pick(e.target.files)}
        />
      </div>
      {files.length === 0 ? (
        <p className="text-sm text-muted">
          No file uploaded. JPG, PNG, TIFF, PDF, DOC or DOCX, up to {MAX_MB}MB.
        </p>
      ) : (
        <ul className="space-y-1">
          {files.map((file) => (
            <li key={file.id} className="flex items-center justify-between gap-2">
              <a
                href={file.url ?? undefined}
                target="_blank"
                rel="noreferrer"
                className="truncate text-primary underline"
              >
                {file.image_name?.replace(/^[0-9a-f]{8}_|^\d+_/, "") || "File"}
              </a>
              <Button
                type="button"
                size="sm"
                variant="danger"
                aria-label={`Delete ${file.image_name}`}
                onClick={() => void remove(file)}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The four papers of a store. They are tied to the store by `incrementId`, so they can be uploaded before it is saved. */
export function StoreDocumentsField({
  incrementId,
  value,
  onChange,
  required,
}: {
  incrementId: string;
  value: StoreFormValues["documents"];
  onChange: (documents: StoreFormValues["documents"]) => void;
  /** Panama needs all four; India does not. */
  required: boolean;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {DOCUMENT_KINDS.map(({ kind, label }) => (
        <DocumentRow
          key={kind}
          kind={kind}
          label={label}
          required={required}
          incrementId={incrementId}
          files={value[kind]}
          onChange={(files) => onChange({ ...value, [kind]: files })}
        />
      ))}
    </div>
  );
}

/** India's one identity paper: choose whether it is an Aadhar or a Voter card, then upload it (Angular `doc_type`). */
export function IdentityDocumentField({
  incrementId,
  type,
  onTypeChange,
  files,
  onFilesChange,
  typeError,
}: {
  incrementId: string;
  type: string;
  onTypeChange: (type: string) => void;
  files: StoreDocumentFile[];
  onFilesChange: (files: StoreDocumentFile[]) => void;
  typeError?: string;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Document Type" required error={typeError}>
        <NativeSelect
          wrapperClassName="block"
          value={type}
          // a paper already uploaded keeps the type it was uploaded as, so it can only change after it is removed
          disabled={files.length > 0}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          <option value="">Document Type</option>
          {IDENTITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </NativeSelect>
      </Field>
      {type ? (
        <DocumentRow
          kind={type}
          label="Store Document"
          required
          single
          incrementId={incrementId}
          files={files}
          onChange={onFilesChange}
        />
      ) : (
        <p className="self-end pb-2 text-sm text-muted">Choose the document type to upload it.</p>
      )}
    </div>
  );
}
