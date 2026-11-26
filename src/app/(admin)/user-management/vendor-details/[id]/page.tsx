import { VendorReviewPage } from "@/features/vendors/review/VendorReviewPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VendorReviewPage vendorId={Number(id)} />;
}
