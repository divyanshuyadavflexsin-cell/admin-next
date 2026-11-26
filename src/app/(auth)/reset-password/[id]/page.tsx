import { AuthCard } from "@/features/auth/AuthCard";
import { ResetPasswordForm } from "@/features/auth/ResetPasswordForm";

export default async function ResetPasswordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AuthCard title="Reset password" subtitle="Choose a new password for your account.">
      <ResetPasswordForm userId={Number(id)} />
    </AuthCard>
  );
}
