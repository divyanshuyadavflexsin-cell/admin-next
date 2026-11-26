import { z } from "zod";
import type { StoredImage } from "@/shared/upload/uploadApi";

export const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "Non - binary / third gender", label: "Non - binary / third gender" },
  { value: "other", label: "Other" },
  { value: "prefer not to say", label: "Prefer not to say" },
] as const;

/** What staff members and sub admins share: a person with a photo, a name, a role and a way to reach them. */
export interface PersonValues {
  image: StoredImage | null;
  first_name: string;
  last_name: string;
  gender: string;
  dob: string;
  employee_position_name: string;
  /** The role's id, as text (it comes from a select). */
  role: string;
  active: boolean;
  email: string;
  calling_code: string;
  mobile: string;
}

export const emptyPerson = (countryId: number | null | undefined): PersonValues => ({
  image: null,
  first_name: "",
  last_name: "",
  gender: "",
  dob: "",
  employee_position_name: "",
  role: "",
  active: true,
  email: "",
  calling_code: countryId === 2 ? "+507" : "+91",
  mobile: "",
});

export const today = () => new Date().toISOString().slice(0, 10);
const text = z.string().trim();

/** The rules the two forms share. A form adds its own fields to this shape. */
export const personShape = {
  image: z
    .object({ image_name: z.string(), dir_name: z.string(), url: z.string() })
    .nullable()
    .refine((v) => v !== null, "Please upload a photo"),
  first_name: text.min(1, "First name is required"),
  last_name: text.min(1, "Last name is required"),
  gender: text.min(1, "Gender is required"),
  dob: text
    .min(1, "Date of birth is required")
    .refine((v) => v === "" || v < today(), "Date of birth must be before today"),
  employee_position_name: text.min(1, "Employee position is required"),
  role: text.min(1, "Role is required"),
  active: z.boolean(),
  email: text
    .min(1, "Email is required")
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address"),
  calling_code: text,
  mobile: text.min(1, "Phone number is required"),
};

/** What is wrong with a draft: an email is needed, and what is filled in must be valid. */
export function personDraftProblems(values: PersonValues) {
  const problems: { field: keyof PersonValues; message: string }[] = [];
  const email = values.email.trim();
  if (!email) problems.push({ field: "email", message: "Email is required" });
  else if (!z.email().safeParse(email).success)
    problems.push({ field: "email", message: "Enter a valid email address" });
  if (values.dob && values.dob >= today())
    problems.push({ field: "dob", message: "Date of birth must be before today" });
  return problems;
}

/** The person's part of what the create, draft and update calls take. */
export function personPayload(v: PersonValues) {
  return {
    first_name: v.first_name,
    last_name: v.last_name,
    email: v.email,
    image_name: v.image?.image_name ?? "",
    dir_name: v.image?.dir_name ?? "",
    calling_code: v.calling_code,
    mobile: v.mobile,
    employee_position: v.role,
    employee_position_name: v.employee_position_name,
    dob: v.dob,
    gender: v.gender,
    status: v.active ? 1 : 0,
  };
}

interface PersonRecord {
  email: string;
  first_name: string | null;
  last_name: string | null;
  image_name: string | null;
  dir_name: string | null;
  image_url: string | null;
  calling_code: string | null;
  mobile: string | null;
  employee_position: number | null;
  employee_position_name: string;
  dob: string | null;
  gender: string | null;
  status: 0 | 1;
}

/** The person's part of the form, from a record the server gave. */
export function personFromRecord(
  m: PersonRecord,
  countryId: number | null | undefined,
): PersonValues {
  const blank = emptyPerson(countryId);
  return {
    image: m.image_url
      ? { image_name: m.image_name ?? "", dir_name: m.dir_name ?? "", url: m.image_url }
      : null,
    first_name: m.first_name ?? "",
    last_name: m.last_name ?? "",
    gender: m.gender ?? "",
    dob: m.dob ?? "",
    employee_position_name: m.employee_position_name,
    role: m.employee_position ? String(m.employee_position) : "",
    active: m.status === 1,
    email: m.email,
    calling_code: m.calling_code || blank.calling_code,
    mobile: m.mobile ?? "",
  };
}
