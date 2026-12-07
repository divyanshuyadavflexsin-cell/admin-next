import { z } from "zod";
import { matchPasswords, passwordSchema } from "@/shared/forms/password";

/** The items down the left of the Account page. Memberships and the language choice are not built yet. */
export const ACCOUNT_ITEMS = [
  { id: "profile", label: "Profile", icon: "user" },
  { id: "security", label: "Security", icon: "shield" },
] as const;
export type AccountItemId = (typeof ACCOUNT_ITEMS)[number]["id"];

/** Change password: the old one, a new one that follows the password rules and differs from it, and its repeat. */
export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    password: passwordSchema,
    password_confirmation: z.string().min(1, "Confirm password is required"),
  })
  .refine(...matchPasswords("password", "password_confirmation"))
  .refine((v) => v.password === "" || v.password !== v.current_password, {
    path: ["password"],
    message: "The new password must be different from the current one",
  });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

const TYPES: Record<string, string> = {
  admin: "Admin",
  vendor: "Vendor",
  staff: "Staff",
  sub_admin: "Sub Admin",
};
export const userTypeLabel = (type: string) => TYPES[type] ?? type;

export const countryLabel = (countryId: number | null | undefined) =>
  countryId === 1 ? "India" : countryId === 2 ? "Panama" : "";

/** Profile: a name (a vendor's stays as their legal name, so the form disables it) and a picture (optional). */
export const profileSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(255, "First name is too long"),
  last_name: z.string().trim().min(1, "Last name is required").max(255, "Last name is too long"),
  image: z.object({ image_name: z.string(), dir_name: z.string(), url: z.string() }).nullable(),
});
export type ProfileValues = z.infer<typeof profileSchema>;
