import type { RefOption } from "@/shared/reference/useReference";

/** A province with the districts (and their townships) under it, as `state_by_country/list` gives it. */
export type Province = RefOption & {
  districts?: { id: number; name: string; townships: { id: number; name: string }[] }[];
};

export const districtsOf = (provinces: Province[] | undefined, provinceId: string) =>
  provinces?.find((p) => String(p.id) === provinceId)?.districts ?? [];

export const townshipsOf = (
  provinces: Province[] | undefined,
  provinceId: string,
  district: string,
) => districtsOf(provinces, provinceId).find((d) => d.name === district)?.townships ?? [];

/** The options of a select, plus the value the store already holds when the list does not know it (old data). */
export function withCurrent(names: string[], current: string): string[] {
  return current && !names.includes(current) ? [current, ...names] : names;
}
