export interface CountryOption {
  id: number;
  name: string;
  flag: string;
}

export const COUNTRIES: readonly CountryOption[] = [
  { id: 1, name: "India", flag: "/images/flags/india.png" },
  { id: 2, name: "Panama", flag: "/images/flags/panama.png" },
];

/** Angular default: anything that is not Panama (2) shows India. */
export const currentCountry = (countryId: number | null | undefined): CountryOption =>
  COUNTRIES.find((c) => c.id === countryId) ?? COUNTRIES[0];

/**
 * Countries a user can switch between. Admins: both. Everyone else: only their own country.
 * (Angular also checked a "Select Marketplace" permission for them, but it read a field the login
 * response does not contain, so it was always false. This keeps today's behavior.)
 */
export function switchableCountries(userType: string, countryId: number | null | undefined) {
  if (userType === "admin") return COUNTRIES;
  const own = currentCountry(countryId);
  return COUNTRIES.filter((c) => c.id === own.id);
}
