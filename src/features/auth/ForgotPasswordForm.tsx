"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Field } from "@/shared/forms/Field";
import { NumberInput } from "@/shared/forms/NumberInput";
import { notify } from "@/shared/notify/notifier";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { requestResetCode, verifyResetCode } from "./passwordResetApi";
import { codeSchema, emailSchema } from "./resetSchemas";
import { useResetFlow } from "./resetFlow";

/** Forgot password: ask for a code by email, then type the code (Angular `passwordreset`). */
export function ForgotPasswordForm() {
  const router = useRouter();
  const setFlow = useResetFlow((s) => s.set);
  const [email, setEmail] = useState<string | null>(null); // set once the code was sent
  const [busy, setBusy] = useState(false);

  const emailForm = useForm({ resolver: zodResolver(emailSchema), defaultValues: { email: "" } });
  const codeForm = useForm({ resolver: zodResolver(codeSchema), defaultValues: { otp: "" } });

  async function sendCode({ email: typed }: { email: string }) {
    setBusy(true);
    try {
      notify.success(
        (await requestResetCode(typed)).message ?? "Your otp has been sent to your email.",
      );
      setEmail(typed);
    } catch (error) {
      notify.error(error);
    } finally {
      setBusy(false);
    }
  }

  async function checkCode({ otp }: { otp: string }) {
    if (!email) return;
    setBusy(true);
    try {
      const answer = await verifyResetCode(email, otp);
      setFlow(answer.user_id, answer.reset_token);
      router.push(`/reset-password/${answer.user_id}`);
    } catch (error) {
      notify.error(error);
      codeForm.reset();
    } finally {
      setBusy(false);
    }
  }

  return email === null ? (
    <form noValidate onSubmit={emailForm.handleSubmit(sendCode)} className="space-y-4">
      <Field label="Email" error={emailForm.formState.errors.email?.message}>
        <Input
          type="email"
          autoComplete="username"
          placeholder="Enter your email"
          {...emailForm.register("email")}
        />
      </Field>
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Sending..." : "Send code"}
      </Button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-primary hover:underline">
          Back to log in
        </Link>
      </p>
    </form>
  ) : (
    <form noValidate onSubmit={codeForm.handleSubmit(checkCode)} className="space-y-4">
      <p className="text-sm text-muted">
        We sent a 6 digit code to <strong>{email}</strong>. It is valid for 15 minutes.
      </p>
      <Field label="Verification code" error={codeForm.formState.errors.otp?.message}>
        <NumberInput
          maxLength={6}
          autoComplete="one-time-code"
          placeholder="000000"
          className="text-center text-lg tracking-[0.5em]"
          {...codeForm.register("otp")}
        />
      </Field>
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Checking..." : "Verify code"}
      </Button>
      <div className="flex justify-between text-sm">
        <button
          type="button"
          className="text-primary hover:underline"
          disabled={busy}
          onClick={() => sendCode({ email })}
        >
          Send a new code
        </button>
        <button type="button" className="text-muted hover:underline" onClick={() => setEmail(null)}>
          Use another email
        </button>
      </div>
    </form>
  );
}
