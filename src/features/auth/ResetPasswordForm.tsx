"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "@/shared/forms/Field";
import { notify } from "@/shared/notify/notifier";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { resetPassword } from "./passwordResetApi";
import { useResetFlow } from "./resetFlow";
import { newPasswordSchema, type NewPasswordValues } from "./resetSchemas";

/** The last step: choose a new password. It only works right after the code was verified in this tab. */
export function ResetPasswordForm({ userId }: { userId: number }) {
  const router = useRouter();
  const flow = useResetFlow();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirm_password: "" },
  });

  if (flow.userId !== userId || !flow.resetToken) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          This link is not valid any more. Ask for a new code to reset your password.
        </p>
        <Link href="/forgot-password" className="block text-center text-primary hover:underline">
          Forgot password
        </Link>
      </div>
    );
  }
  const token = flow.resetToken;

  async function onSubmit(values: NewPasswordValues) {
    setBusy(true);
    try {
      const answer = await resetPassword({ user_id: userId, reset_token: token, ...values });
      flow.clear();
      notify.success(answer.message ?? "Password changed successfully, Please Login.");
      router.replace("/login");
    } catch (error) {
      notify.error(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="New password" error={formState.errors.password?.message}>
        <Input type="password" autoComplete="new-password" {...register("password")} />
      </Field>
      <Field label="Confirm password" error={formState.errors.confirm_password?.message}>
        <Input type="password" autoComplete="new-password" {...register("confirm_password")} />
      </Field>
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Saving..." : "Reset password"}
      </Button>
    </form>
  );
}
