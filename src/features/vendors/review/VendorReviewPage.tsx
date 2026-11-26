"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePermission } from "@/core/auth";
import { Button } from "@/shared/ui/Button";
import { Card, CardBody } from "@/shared/ui/Card";
import { Loader } from "@/shared/ui/Loader";
import { Tabs } from "@/shared/ui/Tabs";
import { APPLICATION_KEY, fetchVendorApplication, VENDORS_KEY } from "../api";
import { CommentsDialog } from "../CommentsDialog";
import { useVendorActions } from "../useVendorActions";
import { vendorLabel } from "../vendorLabel";
import { CommentsPanel } from "./CommentsPanel";
import { DocumentsList } from "./DocumentsList";
import { SectionFields } from "./SectionFields";
import { sectionsFor } from "./sections";

/** A vendor's application read part by part, with the comments on each part and the decision (Angular `VendordetailsPanama`). */
export function VendorReviewPage({ vendorId }: { vendorId: number }) {
  const router = useRouter();
  const canEdit = usePermission("User Management", "EDIT");
  const [tab, setTab] = useState(0);
  const [asking, setAsking] = useState(false);
  const actions = useVendorActions({
    onDecided: () => router.push("/user-management/supplier-list"),
  });
  const application = useQuery({
    queryKey: [VENDORS_KEY, APPLICATION_KEY, vendorId],
    queryFn: ({ signal }) => fetchVendorApplication(vendorId, signal),
  });

  if (application.isPending) return <Loader />;
  if (application.isError)
    return (
      <div className="space-y-3">
        <p role="alert" className="text-danger">
          {application.error.message}
        </p>
        <Link href="/user-management/supplier-list" className="text-primary">
          Back to the vendors list
        </Link>
      </div>
    );

  const app = application.data;
  const sections = sectionsFor(app.user.country_id);
  const section = sections[tab];
  // The comments not yet mailed to the vendor, with the part of the application each is about.
  const waiting = sections.flatMap((s) =>
    app.comments[s.comments]
      .filter((c) => c.status === "0")
      .map((c) => ({ type: s.type, comment: c.comment })),
  );

  return (
    <>
      {actions.busy && <Loader />}
      <div className="mb-4 flex items-center gap-3">
        <Link
          href="/user-management/supplier-list"
          aria-label="Back to the vendors list"
          className="rounded-md p-1 hover:bg-surface-muted"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <h1 className="text-lg">{vendorLabel(app.user)}</h1>
        <span className="text-muted">{app.user.email}</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardBody>
            <Tabs
              tabs={sections.map((section, i) => ({ id: i, label: section.title }))}
              value={tab}
              onChange={setTab}
              justified
              label="Application sections"
            />
            <SectionFields key={section.key} def={section} data={app[section.key]} />
            {section.key === "verification" && <DocumentsList documents={app.documents} />}
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-lg">Application Review</h2>
            <CommentsPanel
              key={section.key}
              vendorId={vendorId}
              type={section.type}
              comments={app.comments[section.comments]}
              canEdit={canEdit}
            />
            {canEdit && (
              <div className="space-y-2 border-t border-border pt-4">
                {app.user.status !== 2 && (
                  <Button
                    className="w-full"
                    variant="success"
                    onClick={() => actions.approve(app.user)}
                  >
                    Approve
                  </Button>
                )}
                {app.user.status !== 3 && (
                  <Button
                    className="w-full"
                    variant="danger"
                    onClick={() => actions.disapprove(app.user)}
                  >
                    Disapprove
                  </Button>
                )}
                <Button
                  className="w-full"
                  variant="outline"
                  disabled={waiting.length === 0}
                  onClick={() => setAsking(true)}
                >
                  More Info{waiting.length > 0 ? ` (${waiting.length})` : ""}
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
      {actions.dialog}
      <CommentsDialog
        open={asking}
        title="All Pending Comments"
        question={`Request more information from ${vendorLabel(app.user)}?`}
        intro="The vendor will be mailed these comments with a link to correct the application:"
        emptyText="There are no comments waiting to be sent."
        comments={waiting}
        confirmText="Request More Info"
        confirmVariant="primary"
        busy={actions.busy}
        onConfirm={() => {
          actions.requestMore(vendorId);
          setAsking(false);
        }}
        onClose={() => setAsking(false)}
      />
    </>
  );
}
