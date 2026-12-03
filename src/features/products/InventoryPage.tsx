"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApiMutation } from "@/shared/hooks/useApiMutation";
import { PageTitle } from "@/shared/layout/PageTitle";
import { notify } from "@/shared/notify/notifier";
import { Alert } from "@/shared/ui/Alert";
import { Button } from "@/shared/ui/Button";
import { Card, CardBody } from "@/shared/ui/Card";
import { Input } from "@/shared/ui/Input";
import { Loader } from "@/shared/ui/Loader";
import { Switch } from "@/shared/ui/Switch";
import { fetchInventory, INVENTORY_KEY, saveInventory } from "./formApi";
import { InventoryImages } from "./InventoryImages";
import {
  comboLabel,
  isInvalid,
  isStarted,
  lineKey,
  toLine,
  toPayload,
  type InventoryLine,
} from "./inventoryLogic";

/** Manage the inventory of a product: price, stock, SKU, pictures and status for each attribute combination. */
export function InventoryPage({ productId }: { productId: number }) {
  const router = useRouter();
  const inventory = useQuery({
    queryKey: [INVENTORY_KEY, productId],
    queryFn: ({ signal }) => fetchInventory(productId, signal),
  });
  // What the admin changed since loading, by combination; everything else is what the server holds.
  const [edits, setEdits] = useState<Record<string, Partial<InventoryLine>>>({});
  const [submitted, setSubmitted] = useState(false);

  const productPrice = inventory.data?.product.price ?? null;
  const lines: InventoryLine[] = (inventory.data?.combinations ?? []).map((data) => {
    const line = toLine(data);
    return { ...line, ...edits[lineKey(line)] };
  });

  const save = useApiMutation({
    run: saveInventory,
    refresh: [[INVENTORY_KEY, productId]],
    onDone: () => {
      setEdits({});
      setSubmitted(false);
    },
  });

  const change = (line: InventoryLine, patch: Partial<InventoryLine>) =>
    setEdits((current) => ({
      ...current,
      [lineKey(line)]: { ...current[lineKey(line)], ...patch },
    }));

  function onSave() {
    setSubmitted(true);
    const started = lines.filter((l) => isStarted(l, productPrice));
    if (started.length === 0) return notify.toast.error("Please fill at least one combination");
    if (started.some(isInvalid)) {
      return notify.toast.error(
        "Please fill SKU, price, quantity and total quantity for every combination you started",
      );
    }
    save.mutate({ product_id: productId, inventories: started.map(toPayload) });
  }

  const product = inventory.data?.product;
  return (
    <>
      {(inventory.isPending || save.isPending) && <Loader />}
      <PageTitle
        title="Manage Inventory"
        breadcrumbs={[
          { label: "Product", href: "/product/product-list" },
          { label: "Manage Inventory", active: true },
        ]}
      />
      <Card>
        <CardBody className="space-y-4">
          {inventory.isError ? (
            <Alert tone="error">{inventory.error.message}</Alert>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base">{product?.product_name}</h2>
                  {product?.product_sku && <p className="text-muted">SKU: {product.product_sku}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => router.push("/product/product-list")}>
                    Cancel
                  </Button>
                  <Button
                    variant="success"
                    onClick={onSave}
                    disabled={save.isPending || lines.length === 0}
                  >
                    Save Inventory
                  </Button>
                </div>
              </div>
              {inventory.isSuccess && lines.length === 0 && (
                <p className="text-muted">
                  No attributes found on this product. Add attributes first to manage inventory
                  combinations.
                </p>
              )}
              {lines.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] border-collapse text-left">
                    <thead className="bg-surface-muted">
                      <tr>
                        {[
                          "S.No",
                          "Combination",
                          "SKU",
                          "Image",
                          "Price",
                          "Special Price",
                          "Quantity",
                          "Total Quantity",
                          "Status",
                        ].map((h) => (
                          <th key={h} className="border border-border p-2 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((line, i) => {
                        const label = comboLabel(line);
                        const bad = submitted && isStarted(line, productPrice) && isInvalid(line);
                        return (
                          <tr key={lineKey(line)} className={bad ? "bg-danger/10" : undefined}>
                            <td className="border border-border p-2">{i + 1}</td>
                            <td className="border border-border p-2">{label}</td>
                            <td className="border border-border p-2">
                              <Input
                                aria-label={`SKU for ${label}`}
                                value={line.sku}
                                onChange={(e) => change(line, { sku: e.target.value })}
                              />
                            </td>
                            <td className="border border-border p-2">
                              <InventoryImages
                                label={label}
                                value={line.images}
                                onChange={(images) => change(line, { images })}
                              />
                            </td>
                            {(
                              ["price", "special_price", "quantity", "total_quantity"] as const
                            ).map((field) => (
                              <td key={field} className="border border-border p-2">
                                <Input
                                  type="number"
                                  min="0"
                                  step={field.includes("price") ? "0.01" : "1"}
                                  aria-label={`${field.replace("_", " ")} for ${label}`}
                                  value={line[field]}
                                  onChange={(e) => change(line, { [field]: e.target.value })}
                                />
                              </td>
                            ))}
                            <td className="border border-border p-2">
                              <label className="flex items-center gap-2">
                                <Switch
                                  label={`Status for ${label}`}
                                  checked={line.status}
                                  onCheckedChange={(status) => change(line, { status })}
                                />
                                {line.status ? "Active" : "Inactive"}
                              </label>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>
    </>
  );
}
