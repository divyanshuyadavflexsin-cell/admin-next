import { describe, expect, it } from "vitest";
import { changePasswordSchema, countryLabel, userTypeLabel } from "./accountForm";

const ok = {
  current_password: "Old#pass1",
  password: "New#pass1",
  password_confirmation: "New#pass1",
};
const problems = (v: object) =>
  changePasswordSchema.safeParse(v).error?.issues.map((i) => `${i.path.join(".")}: ${i.message}`) ??
  [];

describe("change password", () => {
  it("accepts a new password that follows the rules", () => {
    expect(problems(ok)).toEqual([]);
  });

  it("needs the current password", () => {
    expect(problems({ ...ok, current_password: "" })).toContain(
      "current_password: Current password is required",
    );
  });

  it("applies the password rules to the new one", () => {
    expect(problems({ ...ok, password: "short", password_confirmation: "short" })[0]).toMatch(
      /^password: /,
    );
  });

  it("needs the repeat to match", () => {
    expect(problems({ ...ok, password_confirmation: "Other#pass1" })).toEqual([
      "password_confirmation: Passwords do not match",
    ]);
  });

  it("refuses the current password as the new one", () => {
    expect(problems({ ...ok, current_password: "New#pass1" })).toEqual([
      "password: The new password must be different from the current one",
    ]);
  });
});

describe("labels", () => {
  it("names the user types and countries", () => {
    expect(userTypeLabel("sub_admin")).toBe("Sub Admin");
    expect(userTypeLabel("vendor")).toBe("Vendor");
    expect(countryLabel(2)).toBe("Panama");
    expect(countryLabel(null)).toBe("");
  });
});
