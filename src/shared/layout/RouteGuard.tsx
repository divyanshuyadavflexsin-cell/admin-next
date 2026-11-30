"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSessionStore } from "@/core/auth";
import { isRouteAllowed } from "./menu/access";

/** Shows the page only to a user who may open it; anyone else is told so (the menu hides links, this closes the URL). */
export function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useSessionStore((s) => s.user);
  if (!user) return <>{children}</>;
  const viewer = { user_type: user.user_type, permissions: user.permissions };
  if (isRouteAllowed(pathname, viewer)) return <>{children}</>;
  return (
    <div
      role="alert"
      className="mx-auto max-w-md rounded-lg border border-border bg-surface p-8 text-center"
    >
      <h1 className="mb-2 text-lg font-semibold">You do not have access to this page</h1>
      <p className="mb-4 text-sm text-muted">
        Your role does not include this section. Ask an administrator if you need it.
      </p>
      {isRouteAllowed("/dashboard", viewer) && (
        <Link href="/dashboard" className="text-primary underline">
          Back to the dashboard
        </Link>
      )}
    </div>
  );
}
