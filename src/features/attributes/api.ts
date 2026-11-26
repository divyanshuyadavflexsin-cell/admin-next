import { http } from "@/core/auth";
import { legacyListFetcher } from "@/shared/list/legacyList";
import type { Attribute } from "./types";

/** Query key shared by the list and the form, so saving refreshes the list. */
export const ATTRIBUTES_KEY = "attributes";

const ENDPOINT = {
  list: "product/attribute/list",
  create: "product/attribute/create",
  update: (id: number) => `product/attribute/update/${id}`,
  remove: (id: number) => `product/attribute/delete/${id}`,
} as const;

interface Envelope {
  status: boolean;
  message?: string;
}

export const fetchAttributes = legacyListFetcher<Attribute>(ENDPOINT.list);

export async function fetchAttribute(id: number, signal?: AbortSignal): Promise<Attribute | null> {
  const res = await http.get<{ records?: Attribute[] }>(`${ENDPOINT.list}/${id}`, { signal });
  return res.records?.[0] ?? null;
}

/** The old form always sent the type "Check Box" (its type picker was commented out). Kept. */
export const saveAttribute = ({ id, name }: { id?: number; name: string }) =>
  http.post<Envelope>(id ? ENDPOINT.update(id) : ENDPOINT.create, {
    attribute_name: name,
    type: "Check Box",
  });

export const deleteAttribute = (id: number) => http.delete<Envelope>(ENDPOINT.remove(id));
