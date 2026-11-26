import { SubadminForm } from "@/features/subadmin/SubadminForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SubadminForm subadminId={Number(id)} />;
}
