"use client";

import { useQuery } from "@tanstack/react-query";
import { Link2Off } from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { Checkbox } from "@/shared/ui/Checkbox";
import { fetchCategoryAttributes, PRODUCT_FORM_KEY } from "./formApi";

/** What is ticked: the chosen value ids of each attribute. */
export type AttributeSelection = Record<number, number[]>;

/**
 * Step 3: the attributes the category offers, each with its values to tick. For a new product everything the
 * category offers is listed; for an existing one, only the attributes it already has (with an Unlink button).
 */
export function ProductAttributesStep({
  categoryId,
  productId,
  selection,
  onChange,
  onUnlink,
}: {
  categoryId: number;
  productId?: number;
  selection: AttributeSelection | null;
  onChange: (selection: AttributeSelection) => void;
  onUnlink?: (attributeId: number) => void;
}) {
  const attributes = useQuery({
    queryKey: [PRODUCT_FORM_KEY, "attributes", categoryId, productId ?? null],
    queryFn: ({ signal }) => fetchCategoryAttributes(categoryId, productId, signal),
  });
  const list = attributes.data ?? [];
  // Until the admin ticks something, the server's selection (an existing product's values) is shown.
  const current: AttributeSelection =
    selection ?? Object.fromEntries(list.map((a) => [a.id, a.selected]));

  if (attributes.isPending) return <p className="text-muted">Loading attributes...</p>;
  if (list.length === 0)
    return <p className="text-muted">This category has no attributes to choose from.</p>;

  return (
    <div className="space-y-5">
      {list.map((attribute) => (
        <fieldset key={attribute.id}>
          <legend className="mb-2 flex items-center gap-2 text-sm font-medium text-heading">
            {attribute.attribute_name}
            {onUnlink && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                title="Unlink attribute"
                aria-label={`Unlink ${attribute.attribute_name}`}
                onClick={() => onUnlink(attribute.id)}
              >
                <Link2Off className="size-4" aria-hidden />
              </Button>
            )}
          </legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {attribute.attribute_values.map((value) => {
              const chosen = current[attribute.id] ?? [];
              return (
                <Checkbox
                  key={value.id}
                  label={value.attribute_value_name}
                  checked={chosen.includes(value.id)}
                  onChange={(e) =>
                    onChange({
                      ...current,
                      [attribute.id]: e.target.checked
                        ? [...chosen, value.id]
                        : chosen.filter((id) => id !== value.id),
                    })
                  }
                />
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
