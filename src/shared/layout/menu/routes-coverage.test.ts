import { readdirSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { isRouteAllowed } from "./access";
import { MENU } from "./menu.config";

const ADMIN_PAGES = join(process.cwd(), "src", "app", "(admin)");

/** The URL of every page under the signed-in area, with `[id]` turned into an example value. */
function pages(dir = ADMIN_PAGES): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return pages(full);
    if (name !== "page.tsx") return [];
    const route = dir.slice(ADMIN_PAGES.length).split(sep).join("/");
    return [route.replace(/\[[^\]]+\]/g, "1") || "/"];
  });
}

const ACTIONS = ["VIEW", "ADD", "EDIT", "DELETE"];
const holding = (labels: string[]) => ({
  user_type: "staff",
  permissions: labels.map((name) => ({
    name,
    is_checked: true,
    permission: ACTIONS.map((a) => ({ name: a, is_checked: true })),
  })),
});
const everyModule = holding(MENU.flatMap((m) => (m.label && !m.isTitle ? [m.label] : [])));
const nothing = holding([]);

describe("every signed-in page is closed by default", () => {
  // `/forbidden` is the "no access" page itself: it holds nothing and belongs to no module.
  const all = pages().filter((p) => p !== "/forbidden");

  it("found the pages", () => {
    expect(all.length).toBeGreaterThan(40);
  });

  it("is closed to a non-admin who holds no permission, whichever page it is", () => {
    const open = all.filter((p) => isRouteAllowed(p, nothing));
    expect(open).toEqual([]);
  });

  it("is closed to a customer, a vendor or a staff member with no role", () => {
    for (const user_type of ["user", "supplier", "staff", "sub_admin"]) {
      const open = all.filter((p) => isRouteAllowed(p, { user_type, permissions: [] }));
      expect(open, user_type).toEqual([]);
    }
  });

  it("opens a page to someone holding every module, except the pages only an admin may use", () => {
    const closed = all.filter((p) => !isRouteAllowed(p, everyModule));
    // Only the pages whose menu entry says `visibleFor: ["admin"]` may stay closed to a role.
    const adminOnly = MENU.flatMap((m) => m.subItems ?? [])
      .filter((s) => s.visibleFor && !s.visibleFor.includes("staff"))
      .flatMap((s) => [s.link, s.sublink].filter((x): x is string => Boolean(x)));
    const unexplained = closed.filter(
      (p) => !adminOnly.some((a) => p === a || p.startsWith(`${a}/`)),
    );
    expect(unexplained).toEqual([]);
  });

  it("opens everything to an admin", () => {
    expect(all.filter((p) => !isRouteAllowed(p, { user_type: "admin", permissions: [] }))).toEqual(
      [],
    );
  });
});
