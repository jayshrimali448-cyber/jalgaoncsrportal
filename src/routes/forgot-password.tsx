import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Field, inputClass } from "@/components/forms/fields";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Forgot password", "Simulated password reset for the Jalgaon CSR portal demo."),
  component: Forgot,
});

function Forgot() {
  const [sent, setSent] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();
  return (
    <AuthShell title="Forgot password" subtitle="Enter your email and we will show how the reset would work.">
      {sent ? (
        <div className="card-surface p-6 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-soft text-success"><MailCheck className="size-6" /></span>
          <h2 className="mt-4 text-lg font-semibold">Reset link simulated</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            In the real portal a reset link would be emailed to {sent}. This demo does not send email or store passwords,
            so you can simply log in with any password of 6 or more characters.
          </p>
          <Button asChild className="mt-5"><Link to="/login">Back to login</Link></Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit((v) => setSent(v.email))} noValidate className="card-surface space-y-4 p-6">
          <Field label="Email address" htmlFor="email" required error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              className={inputClass}
              aria-invalid={!!errors.email}
              {...register("email", {
                required: "This field is required",
                pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
              })}
            />
          </Field>
          <Button type="submit" size="lg" className="w-full">Send reset link</Button>
          <p className="text-center text-sm"><Link to="/login" className="text-primary hover:underline">Back to login</Link></p>
        </form>
      )}
    </AuthShell>
  );
}
