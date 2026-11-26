import { StoreForm } from "@/features/stores/form/StoreForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StoreForm storeId={Number(id)} />;
}
