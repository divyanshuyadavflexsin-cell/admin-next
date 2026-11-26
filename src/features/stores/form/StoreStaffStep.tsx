"use client";

import { useQuery } from "@tanstack/react-query";
import { Controller, useFormContext } from "react-hook-form";
import { Checkbox } from "@/shared/ui/Checkbox";
import { Loader } from "@/shared/ui/Loader";
import { fetchStaffChoices, STORE_FORM_KEY } from "./storeFormApi";
import type { StoreFormValues } from "./storeForm";

/** Step 2: which staff members work at this store. Staff are created in the Staff Member menu. */
export function StoreStaffStep() {
  const { control } = useFormContext<StoreFormValues>();
  const staff = useQuery({
    queryKey: [STORE_FORM_KEY, "staff"],
    queryFn: ({ signal }) => fetchStaffChoices(signal),
  });

  if (staff.isPending) return <Loader />;
  if (staff.isError) return <p className="text-danger">The staff members could not be loaded.</p>;
  if (staff.data.length === 0)
    return (
      <p className="text-muted">
        There are no active staff members yet. You can add staff from the Staff Member menu and
        assign them to this store later.
      </p>
    );

  return (
    <Controller
      control={control}
      name="staff_ids"
      render={({ field }) => (
        <ul className="grid gap-2 sm:grid-cols-2">
          {staff.data.map((member) => {
            const name =
              `${member.first_name ?? ""} ${member.last_name ?? ""}`.trim() || member.email;
            return (
              <li key={member.id} className="rounded-md border border-border p-3">
                <Checkbox
                  label={
                    <span>
                      {name}
                      {member.employee_position_name && (
                        <span className="block text-xs text-muted">
                          {member.employee_position_name}
                        </span>
                      )}
                    </span>
                  }
                  checked={field.value.includes(member.id)}
                  onChange={(e) =>
                    field.onChange(
                      e.target.checked
                        ? [...field.value, member.id]
                        : field.value.filter((id) => id !== member.id),
                    )
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
    />
  );
}
