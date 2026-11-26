import { StaffForm } from "@/features/staff/StaffForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StaffForm staffId={Number(id)} />;
}
