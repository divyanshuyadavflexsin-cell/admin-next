import { ChatButton } from "@/features/chat/ChatButton";
import { AdminShell } from "@/shared/layout/AdminShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell topbarActions={<ChatButton />}>{children}</AdminShell>;
}
