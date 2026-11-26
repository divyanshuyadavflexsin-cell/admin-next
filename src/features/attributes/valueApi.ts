import { http } from "@/core/auth";
import { legacyListFetcher } from "@/shared/list/legacyList";
import type { AttributeValueRow, ProductChoice } from "./types";

/** One list per attribute, so each has its own cache entry (and saving refreshes just that list). */
export const valuesKey = (attributeId: number) => `attribute-values-${attributeId}`;
export const PRODUCT_CHOICES_KEY = "product-choices";

const ENDPOINT = {
  list: "product/attribute/value/list",
  create: "product/attribute/value/create",
  update: (id: number) => `product/attribute/value/update/${id}`,
  remove: (id: number) => `product/attribute/value/delete/${id}`,
  products: "product/basic/list",
} as const;

interface Envelope {
  status: boolean;
  message?: string;
}

export const fetchValues = (attributeId: number) =>
  legacyListFetcher<AttributeValueRow>(ENDPOINT.list, { extra: { attribute_id: attributeId } });

export interface ValueInput {
  id?: number;
  attributeId: number;
  name: string;
  /** "" clears the product. */
  productId: string;
  /** New picture as base64. Left out when the picture is unchanged. */
  imageBase64?: string;
}

export const saveValue = ({ id, attributeId, name, productId, imageBase64 }: ValueInput) =>
  http.post<Envelope>(id ? ENDPOINT.update(id) : ENDPOINT.create, {
    attribute_id: attributeId,
    attribute_value_name: name,
    product_id: productId,
    ...(imageBase64 ? { image_base64: imageBase64 } : {}),
  });

export const deleteValue = (id: number) => http.delete<Envelope>(ENDPOINT.remove(id));

export async function fetchProductChoices(signal?: AbortSignal): Promise<ProductChoice[]> {
  return (
    (await http.get<{ records?: ProductChoice[] }>(ENDPOINT.products, { signal })).records ?? []
  );
}
