"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { PRODUCT_FORM_KEY, searchCategories } from "./formApi";
import type { ProductFormValues } from "./productSchema";

/** Step 2: search for the category the product belongs to and pick one. */
export function ProductCategoryStep({ onPicked }: { onPicked: () => void }) {
  const { control, setValue } = useFormContext<ProductFormValues>();
  const category = useWatch({ control, name: "category" });
  const [typed, setTyped] = useState("");
  const [searched, setSearched] = useState("");
  const results = useQuery({
    queryKey: [PRODUCT_FORM_KEY, "category-search", searched],
    queryFn: ({ signal }) => searchCategories(searched, signal),
    enabled: searched !== "",
  });

  const pick = (id: number, name: string, path: string[]) => {
    setValue("category", { id, name, path: path.length ? path : [name] }, { shouldDirty: true });
    onPicked();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Input
          type="search"
          className="max-w-md"
          aria-label="Search category"
          placeholder="Example: hats, jeans, smartphone, etc."
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // this step sits inside the product form, which must not be submitted
              setSearched(typed.trim());
            }
          }}
        />
        <Button type="button" onClick={() => setSearched(typed.trim())}>
          Search
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setTyped("");
            setSearched("");
          }}
        >
          Clear Search
        </Button>
      </div>

      {results.data && results.data.length > 0 && (
        <ul className="space-y-2">
          {results.data.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-md border border-border p-2">
              <Button
                type="button"
                size="sm"
                onClick={() => pick(c.id, c.category_name, c.pathByName)}
              >
                Select
              </Button>
              <span>{c.pathByName.join(" > ")}</span>
            </li>
          ))}
        </ul>
      )}
      {results.isSuccess && results.data.length === 0 && (
        <p className="text-center text-muted">No category found!</p>
      )}

      {category && (
        <div>
          <p className="mb-2 font-medium text-heading">Summary of your selected category</p>
          <table className="w-full border border-border text-left">
            <thead className="bg-surface-muted">
              <tr>
                <th className="p-2">Remove</th>
                <th className="p-2">Category Name</th>
                <th className="p-2">Classification Path</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    onClick={() => setValue("category", null, { shouldDirty: true })}
                  >
                    Remove
                  </Button>
                </td>
                <td className="p-2">{category.name}</td>
                <td className="p-2">{category.path.join(" > ")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
