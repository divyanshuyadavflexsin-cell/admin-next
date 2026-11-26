import { AttributeValuesPage } from "@/features/attributes/AttributeValuesPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AttributeValuesPage attributeId={Number(id)} />;
}
