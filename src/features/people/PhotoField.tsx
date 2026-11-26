"use client";

import { useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Field } from "@/shared/forms/Field";
import { ImageUploader } from "@/shared/upload/ImageUploader";
import { uploadImage, type StoredImage } from "@/shared/upload/uploadApi";

/** One required photo of a person. The form must have an `image` value (a `StoredImage` or null). */
export function PhotoField({
  label = "Photo",
  required = true,
}: {
  label?: string;
  required?: boolean;
}) {
  const {
    control,
    formState: { errors },
  } = useFormContext<{ image: StoredImage | null }>();
  // pictures the uploader knows by address, so a removal maps back to name and folder
  const known = useRef(new Map<string, StoredImage>());
  return (
    <Field label={label} required={required} error={errors.image?.message}>
      <Controller
        control={control}
        name="image"
        render={({ field }) => {
          if (field.value) known.current.set(field.value.url, field.value);
          return (
            <ImageUploader
              value={field.value ? [field.value.url] : []}
              maxFiles={1}
              upload={async (file) => {
                const image = await uploadImage(file);
                known.current.set(image.url, image);
                return image.url;
              }}
              onChange={(urls) => field.onChange(known.current.get(urls[0] ?? "") ?? null)}
            />
          );
        }}
      />
    </Field>
  );
}
