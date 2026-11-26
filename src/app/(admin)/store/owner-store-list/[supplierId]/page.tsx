import { StoreListPage } from "@/features/stores/StoreListPage";

export default async function Page({ params }: { params: Promise<{ supplierId: string }> }) {
  const { supplierId } = await params;
  return <StoreListPage supplierId={supplierId} />;
}
