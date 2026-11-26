"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field } from "@/shared/forms/Field";
import { useApiMutation } from "@/shared/hooks/useApiMutation";
import { notify } from "@/shared/notify/notifier";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Modal } from "@/shared/ui/Modal";
import { NativeSelect } from "@/shared/ui/NativeSelect";
import { fileToBase64 } from "@/shared/upload/fileToBase64";
import { validateImageFiles } from "@/shared/upload/validateImages";
import { fetchProductChoices, PRODUCT_CHOICES_KEY, saveValue, valuesKey } from "./valueApi";
import type { AttributeValueRow } from "./types";

const schema = z.object({
  attribute_value_name: z.string().trim().min(1, "Please enter attribute value."),
  product_id: z.string(),
});
type Values = z.infer<typeof schema>;
type Picked = { file: File; preview: string } | null;

const IMAGE_LIMIT_MB = 2; // as in Angular
const FORM_ID = "attribute-value-form";

/** Add (no `value`) or edit an attribute value: its name, an optional product and an optional picture. */
export function AttributeValueDialog({
  attributeId,
  value,
  open,
  onOpenChange,
}: {
  attributeId: number;
  value: AttributeValueRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const save = useApiMutation({
    run: saveValue,
    refresh: [[valuesKey(attributeId)]],
    onDone: () => onOpenChange(false),
  });

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={value ? "Edit Attribute Value" : "Add Attribute Value"}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="success" disabled={save.isPending}>
            {value ? "Save" : "Add"}
          </Button>
        </>
      }
    >
      {/* Mounted only while open, so every opening starts from a clean form. */}
      <ValueForm
        value={value}
        onSubmit={(v, imageBase64) =>
          save.mutate({
            id: value?.id,
            attributeId,
            name: v.attribute_value_name,
            productId: v.product_id,
            imageBase64,
          })
        }
      />
    </Modal>
  );
}

function ValueForm({
  value,
  onSubmit,
}: {
  value: AttributeValueRow | null;
  onSubmit: (values: Values, imageBase64: string | undefined) => void;
}) {
  const [image, setImage] = useState<Picked>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      attribute_value_name: value?.attribute_value_name ?? "",
      product_id: value?.product_id ? String(value.product_id) : "",
    },
  });
  const products = useQuery({
    queryKey: [PRODUCT_CHOICES_KEY],
    queryFn: ({ signal }) => fetchProductChoices(signal),
  });

  function pickImage(file: File | undefined) {
    if (!file) return setImage(null);
    const { accepted, errors: problems } = validateImageFiles([file], {
      existing: 0,
      maxFiles: 1,
      maxSizeMb: IMAGE_LIMIT_MB,
    });
    problems.forEach((message) => notify.error(message));
    setImage(accepted[0] ? { file: accepted[0], preview: URL.createObjectURL(accepted[0]) } : null);
  }

  const submit = handleSubmit(async (v) =>
    onSubmit(v, image ? await fileToBase64(image.file) : undefined),
  );
  const picture = image?.preview ?? (value?.image_url || null);

  return (
    <form id={FORM_ID} noValidate onSubmit={submit} className="space-y-4">
      <Field label="Attribute Value" required error={errors.attribute_value_name?.message}>
        <Input placeholder="Attribute Value" {...register("attribute_value_name")} />
      </Field>
      <Field label="Product (optional)">
        <NativeSelect className="w-full" {...register("product_id")}>
          <option value="">-- Select Product (Optional) --</option>
          {products.data?.map((p) => (
            <option key={p.product_id} value={p.product_id}>
              {p.product_name}
              {p.gtin ? ` (${p.gtin})` : ""}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Image (optional)" hint={`JPG or PNG, up to ${IMAGE_LIMIT_MB} MB`}>
        <Input
          type="file"
          accept=".jpg,.jpeg,.png"
          onChange={(e) => pickImage(e.target.files?.[0])}
          className="h-auto py-2"
        />
      </Field>
      {picture && (
        // eslint-disable-next-line @next/next/no-img-element -- a local preview or a stored picture of unknown size
        <img
          src={picture}
          alt="Attribute value"
          className="max-h-36 rounded-md border border-border"
        />
      )}
    </form>
  );
}
