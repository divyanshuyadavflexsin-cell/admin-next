import { isRouteAllowed } from "./access";

const section = (name: string, ...actions: string[]) => ({
  name,
  is_checked: true,
  permission: actions.map((a) => ({ name: a, is_checked: true })),
});
const staff = (...modules: ReturnType<typeof section>[]) => ({
  user_type: "staff",
  permissions: modules,
});

describe("isRouteAllowed", () => {
  it("lets an admin open everything", () => {
    expect(
      isRouteAllowed("/custom-mail/custom-mail", { user_type: "admin", permissions: [] }),
    ).toBe(true);
  });

  it("closes a page whose menu entry the user cannot see, even when the address is typed in", () => {
    const viewer = staff(section("Store", "VIEW"), section("Role management", "VIEW"));
    expect(isRouteAllowed("/custom-mail/custom-mail", viewer)).toBe(false);
    expect(isRouteAllowed("/custom-mail/mail-template", viewer)).toBe(false);
  });

  it("opens a page whose menu entry the user can see", () => {
    expect(
      isRouteAllowed("/custom-mail/custom-mail", staff(section("Mail Management", "VIEW"))),
    ).toBe(true);
  });

  it("needs the action the entry asks for (Create Role needs ADD)", () => {
    const viewOnly = staff(section("Role management", "VIEW"));
    expect(isRouteAllowed("/role-management/role-list", viewOnly)).toBe(true);
    expect(isRouteAllowed("/role-management/create-role", viewOnly)).toBe(false);
    expect(
      isRouteAllowed(
        "/role-management/create-role",
        staff(section("Role management", "VIEW", "ADD")),
      ),
    ).toBe(true);
  });

  it("opens an edit page that has no entry of its own when the section has a visible entry", () => {
    expect(isRouteAllowed("/store/edit-store/5", staff(section("Store", "VIEW")))).toBe(true);
    expect(isRouteAllowed("/store/edit-store/5", staff(section("Mail Management", "VIEW")))).toBe(
      false,
    );
  });

  it("closes a page that belongs to no section", () => {
    expect(isRouteAllowed("/somewhere-else", staff(section("Store", "VIEW")))).toBe(false);
  });

  it("needs the Dashboard section for the dashboard", () => {
    expect(isRouteAllowed("/dashboard", staff(section("Store", "VIEW")))).toBe(false);
    expect(isRouteAllowed("/dashboard", staff(section("Dashboard", "VIEW")))).toBe(true);
  });
});
