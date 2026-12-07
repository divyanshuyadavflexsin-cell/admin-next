"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field } from "@/shared/forms/Field";
import { useApiMutation } from "@/shared/hooks/useApiMutation";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { changePassword } from "./api";
import { changePasswordSchema, type ChangePasswordValues } from "./accountForm";

const EMPTY: ChangePasswordValues = {
  current_password: "",
  password: "",
  password_confirmation: "",
};

/** Change the password: the current one, then the new one twice. */
export function SecurityTab() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });
  const save = useApiMutation({
    run: changePassword,
    successMessage: "Password has been changed successfully.",
    onDone: () => reset(EMPTY),
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => save.mutate(values))}
      className="max-w-lg space-y-5"
    >
      <Field label="Current Password" required error={errors.current_password?.message}>
        <Input
          type="password"
          autoComplete="current-password"
          placeholder="Current Password"
          {...register("current_password")}
        />
      </Field>
      <Field
        label="New Password"
        required
        error={errors.password?.message}
        hint="At least 8 characters, with an uppercase letter, a lowercase letter, a number and a special character."
      >
        <Input
          type="password"
          autoComplete="new-password"
          placeholder="New Password"
          {...register("password")}
        />
      </Field>
      <Field label="Confirm Password" required error={errors.password_confirmation?.message}>
        <Input
          type="password"
          autoComplete="new-password"
          placeholder="Confirm Password"
          {...register("password_confirmation")}
        />
      </Field>
      <Button type="submit" disabled={save.isPending}>
        Change Password
      </Button>
    </form>
  );
}
