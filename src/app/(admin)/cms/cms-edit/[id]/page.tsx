import { CmsForm } from "@/features/cms/CmsForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CmsForm pageId={Number(id)} />;
}
