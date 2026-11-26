"use client";

import { useQueries } from "@tanstack/react-query";
import { Field } from "@/shared/forms/Field";
import { NativeSelect } from "@/shared/ui/NativeSelect";
import { CATEGORIES_KEY, fetchChildren } from "./api";

/**
 * Cascading parent picker (Angular `app-multilevel-category`): the top level first, then the children of whatever
 * is chosen, down to a category with none, each with its own label ("Parent Id", "Sub-Category(level-1)" ...).
 * `path` is the chosen chain from the top; the last one is the parent. A category cannot be its own parent,
 * so `exclude` hides it.
 */
export function ParentCategoryPicker({
  path,
  onChange,
  exclude,
}: {
  path: number[];
  onChange: (path: number[]) => void;
  exclude?: number;
}) {
  const levels = [null, ...path];
  const results = useQueries({
    queries: levels.map((parentId) => ({
      queryKey: [CATEGORIES_KEY, "children", parentId],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchChildren(parentId, signal),
    })),
  });

  return (
    <div className="space-y-4">
      {levels.map((parentId, level) => {
        const options = (results[level]?.data ?? []).filter((c) => c.id !== exclude);
        if (level > 0 && options.length === 0) return null; // nothing under the chosen category
        return (
          <Field
            key={parentId ?? "top"}
            label={level === 0 ? "Parent Id" : `Sub-Category(level-${level})`}
          >
            <NativeSelect
              wrapperClassName="block"
              value={path[level] ?? ""}
              onChange={(e) => {
                const id = Number(e.target.value);
                onChange(id ? [...path.slice(0, level), id] : path.slice(0, level));
              }}
            >
              <option value="">{level === 0 ? "Main Category" : "Select Sub Category"}</option>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.category_name}
                </option>
              ))}
            </NativeSelect>
          </Field>
        );
      })}
    </div>
  );
}
