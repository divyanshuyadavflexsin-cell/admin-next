import { RoleForm } from "@/features/roles/RoleForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RoleForm roleId={Number(id)} />;
}
