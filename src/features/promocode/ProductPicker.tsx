"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { cn } from "@/shared/utils/cn";
import { fetchProductPage, PRODUCT_PAGE } from "./api";
import type { PickedProduct } from "./promoForm";

const NO_IMAGE = "/images/noimage.jpg";
const label = (p: {
  product_name: string | null;
  product_sku: string | null;
  product_id: number;
}) => p.product_name ?? p.product_sku ?? `Product ${p.product_id}`;

/** Search the products you may use and tick the ones the promo code applies to. What is picked stays on top, so it is
 * seen (and can be removed) whatever the search shows. Angular loaded every page into a scrolling grid and
 * selected by dragging a rectangle. */
export function ProductPicker({
  value,
  onChange,
  invalid,
}: {
  value: PickedProduct[];
  onChange: (next: PickedProduct[]) => void;
  invalid?: boolean;
}) {
  const [typed, setTyped] = useState("");
  const [keyword, setKeyword] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const pages = useInfiniteQuery({
    queryKey: ["promo-products", keyword],
    queryFn: ({ pageParam, signal }) => fetchProductPage(keyword, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (last, all) =>
      all.length * PRODUCT_PAGE < last.total ? all.length + 1 : undefined,
  });
  const products = pages.data?.pages.flatMap((p) => p.products) ?? [];
  const picked = new Set(value.map((p) => p.id));

  const toggle = (id: number, name: string) =>
    onChange(picked.has(id) ? value.filter((p) => p.id !== id) : [...value, { id, label: name }]);

  return (
    <div
      className={cn("space-y-3 rounded-md border p-3", invalid ? "border-danger" : "border-border")}
    >
      {value.length > 0 && (
        <ul aria-label="Selected products" className="flex flex-wrap gap-2">
          {value.map((p) => (
            <li
              key={p.id}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 py-1 pl-3 pr-1 text-sm"
            >
              {p.label}
              <button
                type="button"
                onClick={() => onChange(value.filter((x) => x.id !== p.id))}
                aria-label={`Remove ${p.label}`}
                className="rounded-full p-1 hover:bg-primary/20"
              >
                <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Input
          type="search"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="Search products by name or SKU"
          aria-label="Search products"
          className="max-w-sm"
        />
        <span className="text-sm text-muted">{value.length} selected</span>
      </div>

      {pages.isError ? (
        <p role="alert" className="text-sm text-danger">
          The products could not be loaded.{" "}
          <button type="button" className="underline" onClick={() => void pages.refetch()}>
            Try again
          </button>
        </p>
      ) : pages.isPending ? (
        <p className="text-sm text-muted">Loading products…</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-muted">No products found.</p>
      ) : (
        <ul className="grid max-h-96 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const on = picked.has(p.product_id);
            return (
              <li key={p.product_id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(p.product_id, label(p))}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md border p-2 text-left text-sm",
                    on ? "border-primary bg-primary/5" : "border-border hover:bg-surface-muted",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- stored pictures come from the API host */}
                  <img
                    src={p.featured_image_url ?? NO_IMAGE}
                    alt=""
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(NO_IMAGE)) e.currentTarget.src = NO_IMAGE;
                    }}
                    className="size-12 shrink-0 rounded object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium" title={label(p)}>
                      {label(p)}
                    </span>
                    <span className="block truncate text-muted">SKU: {p.product_sku ?? "N/A"}</span>
                    <span className="block truncate text-muted">
                      {p.product_store?.store_name ?? "N/A"}
                    </span>
                  </span>
                  {on && <Check className="size-4 shrink-0 text-primary" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {pages.hasNextPage && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => void pages.fetchNextPage()}
          disabled={pages.isFetchingNextPage}
        >
          {pages.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      )}
    </div>
  );
}
