import Link from "next/link";

/** What a page request gets when the server decided the role cannot open the page (see `proxy.ts`). */
export default function ForbiddenPage() {
  return (
    <main className="mx-auto mt-24 max-w-md rounded-lg border border-border bg-surface p-8 text-center">
      <h1 className="mb-2 text-lg font-semibold">You do not have access to this page</h1>
      <p className="mb-4 text-sm text-muted">
        Your role does not include this section. Ask an administrator if you need it.
      </p>
      <Link href="/dashboard" className="text-primary underline">
        Back to the dashboard
      </Link>
    </main>
  );
}
