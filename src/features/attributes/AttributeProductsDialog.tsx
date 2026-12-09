"use client";

import { useMemo } from "react";
import { attributeProductsKey, fetchProductsOfAttribute } from "@/features/products/api";
import type { Product } from "@/features/products/types";
import { type Column } from "@/shared/list/DataTable";
import { ServerListTable } from "@/shared/list/ServerListTable";
import { Button } from "@/shared/ui/Button";
import { Modal } from "@/shared/ui/Modal";
import { StatusDot } from "@/shared/ui/StatusDot";
import type { Attribute } from "./types";

const COLUMNS: Column<Product>[] = [
  { key: "no", header: "S.No", cell: (_row, index) => index + 1, className: "w-20" },
  {
    key: "image",
    header: "Product Image",
    cell: (p) =>
      p.featured_image_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- stored or remote address, no fixed size
        <img src={p.featured_image_url} alt="" className="size-14 rounded object-cover" />
      ) : (
        "-"
      ),
  },
  {
    key: "name",
    header: "Product Name",
    sortKey: "product_name",
    cell: (p) => (
      <span className="inline-flex items-center gap-2">
        <StatusDot status={p.status === 0 ? "draft" : "active"} />
        {p.product_name}
      </span>
    ),
  },
  { key: "brand", header: "Brand", cell: (p) => p.brand },
  { key: "gtin", header: "GTIN", cell: (p) => p.gtin },
  {
    key: "store",
    header: "Store Name",
    sortKey: "store_name",
    cell: (p) => p.product_store?.store_name ?? "-",
  },
];

/** A window listing every product that has this attribute. Read only: adding and removing is on the products page. */
export function AttributeProductsDialog({
  attribute,
  onClose,
}: {
  attribute: Attribute | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={attribute !== null}
      onOpenChange={(open) => !open && onClose()}
      title={attribute ? `Products of ${attribute.attribute_name}` : "Products"}
      size="xl"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      {/* Mounted only while open, so the list is fetched when someone looks. */}
      {attribute && <ProductList attributeId={attribute.id} />}
    </Modal>
  );
}

function ProductList({ attributeId }: { attributeId: number }) {
  const fetcher = useMemo(() => fetchProductsOfAttribute(attributeId), [attributeId]);
  return (
    <ServerListTable
      queryKey={attributeProductsKey(attributeId)}
      fetcher={fetcher}
      columns={COLUMNS}
      getRowId={(p) => p.product_id}
      emptyText="No product is assigned to this attribute"
    />
  );
}
