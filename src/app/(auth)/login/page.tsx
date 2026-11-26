import { AuthCard } from "@/features/auth/AuthCard";
import { LoginForm } from "@/features/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthCard title="Welcome back" subtitle="Sign in to continue to the Pantheia admin.">
      <LoginForm />
    </AuthCard>
  );
}
