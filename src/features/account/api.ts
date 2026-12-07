import { unwrapEnvelope } from "@/core/api";
import { AUTH_ENDPOINTS } from "@/core/api/endpoints";
import { http } from "@/core/auth";
import type { ChangePasswordValues, ProfileValues } from "./accountForm";

interface Answer {
  status?: boolean;
  message?: string;
}

/** The signed-in person changes their own password (their other sessions end; this one stays). */
export async function changePassword(values: ChangePasswordValues) {
  return unwrapEnvelope(await http.post<Answer>(AUTH_ENDPOINTS.changePassword, values));
}

export interface SavedProfile {
  first_name: string;
  last_name: string;
  image_name: string | null;
  dir_name: string | null;
  profile_image: string | null;
}

/** The signed-in person changes their own name and picture (the server only ever changes the caller). */
export async function saveProfile(values: ProfileValues) {
  return unwrapEnvelope(
    await http.post<Answer & { profile: SavedProfile }>("account/profile", {
      first_name: values.first_name,
      last_name: values.last_name,
      image_name: values.image?.image_name ?? "",
      dir_name: values.image?.dir_name ?? "",
    }),
  );
}
