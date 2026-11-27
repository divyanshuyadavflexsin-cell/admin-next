import { RouteParams } from "@/shared/routing/RouteParams";
import { AuthCard } from "@/features/auth/AuthCard";
import { ResetPasswordForm } from "@/features/auth/ResetPasswordForm";

export default function ResetPasswordPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <RouteParams params={params}>
      {({ id }) => (
        <AuthCard title="Reset password" subtitle="Choose a new password for your account.">
          <ResetPasswordForm userId={Number(id)} />
        </AuthCard>
      )}
    </RouteParams>
  );
}
