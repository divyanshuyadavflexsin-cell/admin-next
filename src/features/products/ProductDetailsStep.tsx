"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Field } from "@/shared/forms/Field";
import { RichTextEditor } from "@/shared/forms/RichTextEditor";
import { Input } from "@/shared/ui/Input";
import { NativeSelect } from "@/shared/ui/NativeSelect";
import { Textarea } from "@/shared/ui/Textarea";
import { ImageGuidelines } from "@/shared/upload/ImageGuidelines";
import { ImageUploader } from "@/shared/upload/ImageUploader";
import {
  fetchDiscountTypes,
  fetchStoreChoices,
  PRODUCT_FORM_KEY,
  uploadProductImage,
} from "./formApi";
import {
  discountProblem,
  isPercent,
  PRODUCT_CODE_TYPES,
  type ProductFormValues,
} from "./productSchema";
import type { ProductImage } from "./types";

/** How many pictures a product may have (the old product form allowed ten). */
const PRODUCT_IMAGES = 10;

/** Step 1: the product's details, price, stock, SEO text and pictures. */
export function ProductDetailsStep() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ProductFormValues>();
  const stores = useQuery({
    queryKey: [PRODUCT_FORM_KEY, "stores"],
    queryFn: ({ signal }) => fetchStoreChoices(signal),
  });
  const discounts = useQuery({
    queryKey: [PRODUCT_FORM_KEY, "discounts"],
    queryFn: ({ signal }) => fetchDiscountTypes(signal),
  });
  // Pictures the uploader knows by address, so a reorder or removal maps back to name and folder.
  const known = useRef(new Map<string, ProductImage>());

  const [price, discount, discountType] = useWatch({
    control,
    name: ["price", "discount", "discount_type"],
  });
  const typeName = discounts.data?.find((d) => String(d.id) === discountType)?.discount_type;
  const discountError = discountProblem({
    discount,
    price,
    percent: isPercent(typeName),
    hasType: Boolean(discountType),
  });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Store Name" required error={errors.store_id?.message}>
        <NativeSelect wrapperClassName="block" {...register("store_id")}>
          <option value="">Select Store</option>
          {(stores.data ?? []).map((s) => (
            <option key={s.id} value={s.id}>
              {s.store_name}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Product Name" required error={errors.product_name?.message}>
        <Input placeholder="Product Name" {...register("product_name")} />
      </Field>
      <Field label="Brand" error={errors.brand?.message}>
        <Input placeholder="Brand" {...register("brand")} />
      </Field>
      <Field label="SKU" required error={errors.product_sku?.message}>
        <Input placeholder="SKU" {...register("product_sku")} />
      </Field>
      <Field label="GTIN" required error={errors.gtin?.message}>
        <Input placeholder="GTIN" {...register("gtin")} />
      </Field>
      <Field label="MPN" required error={errors.mpn?.message}>
        <Input placeholder="MPN" {...register("mpn")} />
      </Field>
      <Field label="Product Code Type">
        <NativeSelect wrapperClassName="block" {...register("product_code_type")}>
          <option value="">Select Product Code Type</option>
          {PRODUCT_CODE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Tax on product (%)" error={errors.tax_on_product?.message}>
        <Input type="number" min="0" step="any" placeholder="Tax" {...register("tax_on_product")} />
      </Field>
      <Field label="Price" required error={errors.price?.message}>
        <Input type="number" min="1" step="any" placeholder="Price" {...register("price")} />
      </Field>
      <Field label="Keywords" hint="Separate keywords with commas">
        <Input placeholder="Keywords" {...register("keywords")} />
      </Field>
      <Field label="Discount type (Optional)">
        <NativeSelect wrapperClassName="block" {...register("discount_type")}>
          <option value="">Discount type</option>
          {(discounts.data ?? []).map((d) => (
            <option key={d.id} value={d.id}>
              {d.discount_type}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Discount (Optional)" error={discountError ?? undefined}>
        <Input type="number" min="0" step="any" placeholder="Discount" {...register("discount")} />
      </Field>
      <Field label="Quantity" required error={errors.quantity?.message}>
        <Input type="number" min="1" placeholder="Quantity" {...register("quantity")} />
      </Field>
      <Field label="Total Quantity" required error={errors.total_quantity?.message}>
        <Input type="number" min="1" placeholder="Total Quantity" {...register("total_quantity")} />
      </Field>
      <Field label="Meta Title" required error={errors.meta_title?.message}>
        <Input placeholder="Meta Title" {...register("meta_title")} />
      </Field>
      <Field label="Meta Description" required error={errors.meta_description?.message}>
        <Textarea rows={3} placeholder="Meta Description" {...register("meta_description")} />
      </Field>
      <Field
        label="Product Description"
        required
        error={errors.description?.message}
        className="sm:col-span-2"
      >
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <RichTextEditor
              label="Product Description"
              placeholder="Description"
              value={field.value}
              onChange={field.onChange}
              invalid={!!errors.description}
            />
          )}
        />
      </Field>
      <Field
        label="Product Specification"
        required
        error={errors.specification?.message}
        className="sm:col-span-2"
      >
        <Controller
          control={control}
          name="specification"
          render={({ field }) => (
            <RichTextEditor
              label="Product Specification"
              placeholder="Specification"
              value={field.value}
              onChange={field.onChange}
              invalid={!!errors.specification}
            />
          )}
        />
      </Field>
      <div className="sm:col-span-2">
        <p className="mb-1 text-sm font-medium text-heading">
          Product Images <span className="text-danger">*</span>
        </p>
        <ImageGuidelines noun="Product" max={PRODUCT_IMAGES} />
        <Controller
          control={control}
          name="images"
          render={({ field }) => {
            field.value.forEach((image) => known.current.set(image.url, image));
            return (
              <ImageUploader
                value={field.value.map((i) => i.url)}
                maxFiles={PRODUCT_IMAGES}
                upload={async (file) => {
                  const image = await uploadProductImage(file);
                  known.current.set(image.url, image);
                  return image.url;
                }}
                onChange={(urls) =>
                  field.onChange(
                    urls.flatMap((url) => {
                      const image = known.current.get(url);
                      return image ? [image] : [];
                    }),
                  )
                }
              />
            );
          }}
        />
        {errors.images && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {errors.images.message}
          </p>
        )}
      </div>
    </div>
  );
}
