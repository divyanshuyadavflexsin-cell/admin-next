import { z } from "zod";

const text = z.string().trim();

/** The billing details saved with a card (the rules of the old form, the apartment line is no longer forced). */
export const billingSchema = z.object({
  name: text.min(1, "Cardholder name is required"),
  line1: text.min(1, "Street address is required"),
  line2: text,
  city: text.min(1, "City is required"),
  state: text.min(1, "State / Province / Region is required"),
  country: text.min(1, "Country is required"),
  postal_code: text.min(1, "Postcode, PIN or ZIP code is required"),
  calling_code: text,
  phone: text
    .min(1, "Phone number is required")
    .refine((v) => v === "" || /^\d{6,15}$/.test(v), "Please enter a valid phone number"),
});

export type BillingValues = z.infer<typeof billingSchema>;

/** What Stripe stores with the card as its billing details. */
export function toBillingDetails(v: BillingValues) {
  return {
    name: v.name,
    phone: `${v.calling_code}${v.phone}`,
    address: {
      line1: v.line1,
      line2: v.line2 || undefined,
      city: v.city,
      state: v.state,
      country: v.country,
      postal_code: v.postal_code,
    },
  };
}
