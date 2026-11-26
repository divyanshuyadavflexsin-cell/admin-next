"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader } from "@/shared/ui/Loader";
import { Modal } from "@/shared/ui/Modal";
import { fetchStore, STORES_KEY } from "./api";
import type { StoreDetail, StoreDocumentFile } from "./types";

type Row = [string, React.ReactNode];

/** A heading and its label/value lines; lines with no value are left out. */
function Section({ title, rows }: { title: string; rows: Row[] }) {
  const shown = rows.filter(([, value]) => value !== null && value !== undefined && value !== "");
  if (shown.length === 0) return null;
  return (
    <section className="space-y-2">
      <h3 className="text-base font-semibold">{title}</h3>
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {shown.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Files({ files }: { files: StoreDocumentFile[] }) {
  if (files.length === 0) return <span className="text-muted">-</span>;
  return (
    <span className="flex flex-wrap gap-2">
      {files.map((f, index) => (
        <a
          key={f.id}
          href={f.url ?? undefined}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline"
        >
          {f.image_name?.replace(/^\d+_/, "") || `File ${index + 1}`}
        </a>
      ))}
    </span>
  );
}

function DetailBody({ store }: { store: StoreDetail }) {
  const a = store.address;
  const b = store.bank_details;
  const place = (p: typeof a | typeof b): Row[] => [
    ["Country", p.country_name],
    ["Province / State", p.state_name],
    ["City / District", p.city],
    ["Township", p.township],
    ["Neighborhood", p.neighborhood],
    ["Address Line 1", p.address_1],
    ["Address Line 2", p.address_2],
  ];
  const d = store.documents;
  return (
    <div className="space-y-6">
      <Section
        title="Store Details"
        rows={[
          ["Store Name", store.store_name],
          ["RUC", store.ruc],
          ["Store Registration Id", store.store_reg_id],
          ["Email", store.email],
          ["Business Website", store.website],
          ["Phone Number", store.mobile ? `${store.calling_code ?? ""}${store.mobile}` : null],
        ]}
      />
      <Section
        title="Store Address"
        rows={[
          ...place(a),
          ["Map Pin Location", a.latitude && a.longitude ? `${a.latitude}, ${a.longitude}` : null],
        ]}
      />
      <Section
        title="Store Documents"
        rows={[
          // each paper only when the store has one: India holds an identity paper, Panama four others
          ...(
            [
              ["Document", d.identity],
              [
                "Bank Account or Credit Card Statement",
                d.bank_account_statement_or_credit_card_statement,
              ],
              ["Certificate of Public Registry", d.certificate_of_public_registry],
              ["Business License", d.business_license],
              ["Utility Bill", d.utility_bill],
            ] as [string, StoreDocumentFile[] | undefined][]
          )
            .filter(([, files]) => (files?.length ?? 0) > 0)
            .map(([label, files]): Row => [label, <Files key={label} files={files!} />]),
        ]}
      />
      {store.open_hours.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-base font-semibold">Opening Hours</h3>
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-1 pr-4 font-medium">Day</th>
                <th className="py-1 pr-4 font-medium">Status</th>
                <th className="py-1 pr-4 font-medium">From</th>
                <th className="py-1 font-medium">To</th>
              </tr>
            </thead>
            <tbody>
              {store.open_hours.map((h) => (
                <tr key={h.day} className="border-t border-border">
                  <td className="py-1 pr-4">{h.day}</td>
                  <td className="py-1 pr-4 capitalize">{h.status}</td>
                  <td className="py-1 pr-4">{h.status === "open" ? h.from : "N/A"}</td>
                  <td className="py-1">{h.status === "open" ? h.to : "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {store.staff.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-base font-semibold">Staff Members</h3>
          <ul className="space-y-2">
            {store.staff.map((m) => (
              <li key={m.id} className="flex items-center gap-3">
                {m.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- stored address, no fixed size
                  <img src={m.image_url} alt="" className="size-10 rounded-full object-cover" />
                ) : (
                  <span className="size-10 rounded-full bg-surface-muted" aria-hidden />
                )}
                <span>
                  {`${m.first_name ?? ""} ${m.last_name ?? ""}`.trim()}
                  {m.employee_position_name && (
                    <span className="block text-xs text-muted">{m.employee_position_name}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Section
        title="Store Bank Detail"
        rows={[
          ["Bank Name", b.bank_name_label || b.bank_name],
          ["Account Type", b.account_type_name || b.account_type],
          ["Account Holder Name", b.account_holder_name],
          ["Account Number", b.account_number],
          ["ABA Number", b.aba_number],
          ...place(b),
        ]}
      />
      {store.images.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-base font-semibold">Store Images</h3>
          <div className="flex flex-wrap gap-2">
            {store.images.map((image, index) =>
              image.url ? (
                // eslint-disable-next-line @next/next/no-img-element -- stored address, no fixed size
                <img key={index} src={image.url} alt="" className="size-24 rounded object-cover" />
              ) : null,
            )}
          </div>
        </section>
      )}
    </div>
  );
}

/** Read-only view of one store (Angular `store-view`). */
export function StoreViewDialog({
  storeId,
  onClose,
}: {
  storeId: number | null;
  onClose: () => void;
}) {
  const { data, isPending, isError } = useQuery({
    queryKey: [STORES_KEY, "detail", storeId],
    queryFn: ({ signal }) => fetchStore(storeId as number, signal),
    enabled: storeId !== null,
  });
  return (
    <Modal
      open={storeId !== null}
      onOpenChange={(open) => !open && onClose()}
      title={data?.store_name || "Store"}
      size="lg"
    >
      {storeId !== null && isPending && <Loader />}
      {isError && <p className="text-danger">The store could not be loaded.</p>}
      {data === null && <p className="text-muted">Store not found.</p>}
      {data && <DetailBody store={data} />}
    </Modal>
  );
}
