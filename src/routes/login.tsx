import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BookOpenCheck, Eye, EyeOff, HeartHandshake, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Field, inputClass } from "@/components/forms/fields";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useStore } from "@/context/store";
import { pageHead } from "@/lib/head";
import { dashboardPath } from "@/lib/notifLink";
import type { Role } from "@/types";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Login", "Log in to the Jalgaon CSR portal demo as a donor, receiver or admin."),
  component: Login,
});

interface LoginForm {
  email: string;
  password: string;
}

const DEMO: { role: Role; label: string; who: string; icon: typeof ShieldCheck }[] = [
  { role: "donor", label: "Donor", who: "KBX, Bambhori (illustrative)", icon: HeartHandshake },
  { role: "receiver", label: "Receiver", who: "Rural government school, Mhasawad", icon: BookOpenCheck },
  { role: "admin", label: "Admin", who: "Portal administrator", icon: ShieldCheck },
];

function Login() {
  const { t, login, loginAs } = useStore();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const { register, handleSubmit, formState: { errors }, setError } = useForm<LoginForm>();

  const go = (role: Role, name: string) => {
    toast.success(`Welcome, ${name}.`);
    void navigate({ to: dashboardPath(role) });
  };

  const onSubmit = (v: LoginForm) => {
    // Simulated authentication: the password is checked for length only and never stored.
    const u = login(v.email, remember);
    if (!u) {
      setError("email", { message: "No active demo account uses this email. Try a demo login below." });
      return;
    }
    go(u.role, u.name);
  };

  return (
    <AuthShell title={t("Welcome back")} subtitle="Log in to continue to your dashboard.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="card-surface space-y-4 p-6">
        <Field label="Email address" htmlFor="email" required error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="donor@demo.in"
            className={inputClass}
            aria-invalid={!!errors.email}
            {...register("email", {
              required: "This field is required",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
            })}
          />
        </Field>
        <Field label="Password" htmlFor="password" required error={errors.password?.message}>
          <div className="relative">
            <Input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Any 6 or more characters"
              className={`${inputClass} pr-11`}
              aria-invalid={!!errors.password}
              {...register("password", {
                required: "This field is required",
                minLength: { value: 6, message: "Password must be at least 6 characters" },
              })}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-2">
            <Checkbox checked={remember} onCheckedChange={(c) => setRemember(c === true)} />
            {t("Remember me")}
          </label>
          <Link to="/forgot-password" className="text-primary hover:underline">{t("Forgot password?")}</Link>
        </div>
        <Button type="submit" size="lg" className="w-full">{t("Login")}</Button>
        <p className="text-center text-sm text-muted-foreground">
          New here? <Link to="/register" className="text-primary hover:underline">{t("Register")}</Link>
        </p>
      </form>

      <div className="card-surface mt-5 p-6">
        <h2 className="text-base font-semibold">{t("Demo login")}</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">One click, no password needed. All accounts are fictional.</p>
        <div className="mt-4 space-y-2">
          {DEMO.map((d) => (
            <button
              key={d.role}
              type="button"
              onClick={() => {
                const u = loginAs(d.role);
                if (u) go(u.role, u.name);
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:bg-accent"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary"><d.icon className="size-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Continue as {t(d.label)}</span>
                <span className="block truncate text-xs text-muted-foreground">{d.who} · {d.role}@demo.in</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
