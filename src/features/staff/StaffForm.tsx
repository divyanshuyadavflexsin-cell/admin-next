"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { useSessionStore } from "@/core/auth";
import { PersonFields, PersonStatus } from "@/features/people/PersonFields";
import { fetchStoreChoices, STORES_KEY } from "@/features/stores/api";
import { Field } from "@/shared/forms/Field";
import { useApiMutation } from "@/shared/hooks/useApiMutation";
import { PageTitle } from "@/shared/layout/PageTitle";
import { notify } from "@/shared/notify/notifier";
import { Button } from "@/shared/ui/Button";
import { Card, CardBody } from "@/shared/ui/Card";
import { Checkbox } from "@/shared/ui/Checkbox";
import { Loader } from "@/shared/ui/Loader";
import { fetchStaffMember, saveStaff, saveStaffDraft, STAFF_KEY } from "./api";
import {
  buildStaffPayload,
  draftProblems,
  emptyStaff,
  staffSchema,
  valuesFromStaff,
  type StaffFormValues,
} from "./staffForm";

/** What a staff form needs to run inside a window on another page (the store form's "Add Staff-Member"). */
export interface EmbeddedStaff {
  /** Called after a member is saved, with their user id: the window closes and the page refreshes its list. */
  onSaved: (userId?: number) => void;
  onCancel: () => void;
}

/** Add (no id) or edit (with the person's user id) a staff member; `embedded` shows it without the page frame. */
export function StaffForm({ staffId, embedded }: { staffId?: number; embedded?: EmbeddedStaff }) {
  const signedIn = useSessionStore((s) => s.user !== null);
  return signedIn ? <StaffFormBody staffId={staffId} embedded={embedded} /> : <Loader />;
}

function StaffFormBody({ staffId, embedded }: { staffId?: number; embedded?: EmbeddedStaff }) {
  const router = useRouter();
  const editing = staffId !== undefined;
  const country = useSessionStore((s) => s.user?.country_id);
  /** The draft a new member was saved as, so saving again changes it instead of adding another. */
  const [draftId, setDraftId] = useState<number | null>(null);

  const methods = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    mode: "onChange", // an error goes away as soon as the field is filled in
    defaultValues: emptyStaff(country),
  });
  const { control, reset, getValues, handleSubmit, setError } = methods;

  const existing = useQuery({
    queryKey: [STAFF_KEY, "one", staffId],
    queryFn: ({ signal }) => fetchStaffMember(staffId!, signal),
    enabled: editing,
  });
  useEffect(() => {
    if (existing.data) reset(valuesFromStaff(existing.data, country));
  }, [existing.data, reset, country]);

  const stores = useQuery({
    queryKey: [STORES_KEY, "choices"],
    queryFn: ({ signal }) => fetchStoreChoices(signal),
  });

  const save = useApiMutation({
    run: saveStaff,
    refresh: [[STAFF_KEY]],
    onDone: (response) =>
      embedded
        ? embedded.onSaved(response.user_id)
        : router.push("/staff-member/staff-member-list"),
  });
  const draft = useApiMutation({
    run: saveStaffDraft,
    refresh: [[STAFF_KEY]],
    onDone: (response) => {
      if (response.user_id) setDraftId(response.user_id);
    },
  });

  const submit = handleSubmit(
    (values) =>
      save.mutate({ id: staffId ?? draftId ?? undefined, payload: buildStaffPayload(values) }),
    () => notify.error("Please fill in the required fields"),
  );

  /** "Save for later": only an email is needed, and what is filled in must be valid. */
  function saveForLater() {
    const problems = draftProblems(getValues());
    if (problems.length > 0) {
      problems.forEach((p) => setError(p.field, { message: p.message }));
      return notify.error(problems[0].message);
    }
    draft.mutate(buildStaffPayload(getValues(), { userId: staffId ?? draftId ?? undefined }));
  }

  const title = editing ? "Edit Staff-Member" : "Add Staff-Member";
  const busy = save.isPending || draft.isPending || (editing && existing.isPending);
  const form = (
    <>
      {editing && existing.isSuccess && !existing.data ? (
        <p role="alert" className="text-danger">
          This staff member was not found, or you do not have access to them.
        </p>
      ) : (
        <FormProvider {...methods}>
          <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-6">
            <PersonFields editing={editing} />

            <Field label="Affiliated Stores" hint="The stores this person works at.">
              <Controller
                control={control}
                name="store_ids"
                render={({ field }) =>
                  (stores.data ?? []).length === 0 ? (
                    <p className="text-sm text-muted">No stores yet.</p>
                  ) : (
                    <ul className="grid max-h-56 gap-2 overflow-y-auto rounded-md border border-border p-3 sm:grid-cols-2">
                      {(stores.data ?? []).map((store) => (
                        <li key={store.id}>
                          <Checkbox
                            label={store.store_name}
                            checked={field.value.includes(store.id)}
                            onChange={(e) =>
                              field.onChange(
                                e.target.checked
                                  ? [...field.value, store.id]
                                  : field.value.filter((id) => id !== store.id),
                              )
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  )
                }
              />
            </Field>

            <PersonStatus />

            <div className="flex flex-wrap justify-end gap-3">
              {embedded && (
                <Button type="button" variant="outline" onClick={embedded.onCancel}>
                  Cancel
                </Button>
              )}
              {!editing && (
                <Button type="button" variant="outline" onClick={saveForLater} disabled={busy}>
                  Save for later
                </Button>
              )}
              <Button type="button" onClick={submit} disabled={busy}>
                Submit
              </Button>
            </div>
          </form>
        </FormProvider>
      )}
    </>
  );
  if (embedded) {
    return (
      <>
        {busy && <Loader />}
        <div className="space-y-6">{form}</div>
      </>
    );
  }
  return (
    <>
      {busy && <Loader />}
      <PageTitle
        title="Staff Member"
        breadcrumbs={[
          { label: "Staff Member", href: "/staff-member/staff-member-list" },
          { label: title, active: true },
        ]}
      />
      <Card>
        <CardBody className="space-y-6">
          <h2 className="text-base font-semibold">{title}</h2>
          {form}
        </CardBody>
      </Card>
    </>
  );
}
