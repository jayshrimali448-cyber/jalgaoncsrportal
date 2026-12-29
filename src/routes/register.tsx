import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Field, SelectField, inputClass } from "@/components/forms/fields";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/context/store";
import { pageHead } from "@/lib/head";
import { searchStrings } from "@/lib/search";
import { cn } from "@/lib/utils";
import { registerOrg } from "@/services/actions";
import { ORG_TYPES, SECTORS, TALUKAS, type OrgType } from "@/types";

export const Route = createFileRoute("/register")({
  validateSearch: searchStrings("role"),
  head: () => pageHead("Register", "Register a donor or receiver organization on the Jalgaon CSR portal demo."),
  component: Register,
});

interface RegForm {
  name: string;
  legalName: string;
  cin: string;
  pan: string;
  address: string;
  orgType: string;
  registrationNumber: string;
  district: string;
  taluka: string;
  village: string;
  contactPerson: string;
  email: string;
  phone: string;
  sector: string;
  password: string;
  confirm: string;
}

const REQUIRED = "This field is required";

function Register() {
  const search = Route.useSearch();
  const routeNavigate = Route.useNavigate();
  const navigate = useNavigate();
  const { t, db, actAnon, startSession } = useStore();
  const isDonor = search.role === "donor";
  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    formState: { errors },
  } = useForm<RegForm>({ defaultValues: { district: "Jalgaon", orgType: "", taluka: "", sector: "" } });

  const onSubmit = (v: RegForm) => {
    if (db.users.some((u) => u.email.toLowerCase() === v.email.trim().toLowerCase())) {
      setError("email", { message: "An account with this email already exists." });
      return;
    }
    // The password is validated but never stored (simulated authentication).
    const user = actAnon((d) =>
      registerOrg(d, {
        kind: isDonor ? "donor" : "receiver",
        name: v.name.trim(),
        legalName: (isDonor ? v.legalName : v.name).trim(),
        orgType: isDonor ? undefined : (v.orgType as OrgType),
        registrationNumber: isDonor ? "" : v.registrationNumber.trim(),
        cin: isDonor ? v.cin.trim().toUpperCase() : "",
        pan: isDonor ? v.pan.trim().toUpperCase() : "",
        address: isDonor ? v.address.trim() : `${v.village.trim()}, Tal. ${v.taluka}, Dist. Jalgaon, Maharashtra`,
        district: "Jalgaon",
        taluka: isDonor ? "Jalgaon" : v.taluka,
        village: isDonor ? "" : v.village.trim(),
        contactPerson: v.contactPerson.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
        sectors: isDonor ? [] : [v.sector],
        supportNeeds: [],
        description: "",
      }),
    );
    startSession(user);
    toast.success(
      isDonor
        ? "Registration successful. Welcome to your donor dashboard."
        : "Registration successful. You can add your documents at any time.",
    );
    void navigate({ to: isDonor ? "/donor" : "/receiver" });
  };

  const text = (name: keyof RegForm, label: string, opts: { required?: boolean; type?: string; placeholder?: string; hint?: string; pattern?: { value: RegExp; message: string } } = {}) => (
    <Field label={label} htmlFor={name} required={opts.required ?? true} error={errors[name]?.message} {...(opts.hint ? { hint: opts.hint } : {})}>
      <Input
        id={name}
        type={opts.type ?? "text"}
        placeholder={opts.placeholder}
        className={inputClass}
        aria-invalid={!!errors[name]}
        {...register(name, {
          ...((opts.required ?? true) ? { required: REQUIRED } : {}),
          ...(opts.pattern ? { pattern: opts.pattern } : {}),
        })}
      />
    </Field>
  );
  const select = (name: "orgType" | "taluka" | "sector" | "district", label: string, options: readonly string[]) => (
    <Field label={label} htmlFor={name} required error={errors[name]?.message}>
      <Controller
        control={control}
        name={name}
        rules={{ required: REQUIRED }}
        render={({ field }) => (
          <SelectField id={name} value={field.value} onChange={field.onChange} options={options} placeholder="Select" ariaLabel={label} invalid={!!errors[name]} />
        )}
      />
    </Field>
  );
  const email = { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" };
  const phone = { value: /^[0-9 +-]{10,14}$/, message: "Enter a 10-digit phone number" };

  return (
    <AuthShell wide title={t("Register")} subtitle="Create a demo account for your organization.">
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-background p-1 shadow-soft" role="tablist" aria-label="Account type">
        {(["donor", "receiver"] as const).map((r) => {
          const selected = (r === "donor") === isDonor;
          return (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => void routeNavigate({ to: ".", search: { role: r }, replace: true })}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                selected ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t(r === "donor" ? "Donor" : "Receiver")}
            </button>
          );
        })}
      </div>

      <form key={isDonor ? "donor" : "receiver"} onSubmit={handleSubmit(onSubmit)} noValidate className="card-surface space-y-5 p-6">
        {!isDonor && (
          <p className="rounded-xl bg-info-soft px-4 py-3 text-sm text-foreground">{t("You can register now and add documents later.")}</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {isDonor ? (
            <>
              {text("legalName", "Organization legal name")}
              {text("name", "Company name")}
              {text("cin", "CIN (where applicable)", { required: false, hint: "Demo only: use a made-up value." })}
              {text("pan", "PAN", {
                placeholder: "ABCDE1234F",
                hint: "Demo only: use a made-up value, never a real PAN.",
                pattern: { value: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/, message: "PAN format is 5 letters, 4 digits, 1 letter" },
              })}
              <Field label="Organization address" htmlFor="address" required error={errors.address?.message} className="sm:col-span-2">
                <Textarea id="address" rows={2} className="rounded-xl" aria-invalid={!!errors.address} {...register("address", { required: REQUIRED })} />
              </Field>
              {text("contactPerson", "Authorized contact name")}
            </>
          ) : (
            <>
              {text("name", "Organization name")}
              {select("orgType", "Organization type", ORG_TYPES)}
              {text("registrationNumber", "Registration number", { hint: "Demo only: use a made-up number." })}
              {select("district", "District", ["Jalgaon"])}
              {select("taluka", "Taluka", TALUKAS)}
              {text("village", "Village")}
              {text("contactPerson", "Contact person")}
              {select("sector", "Sector", SECTORS)}
            </>
          )}
          {text("email", "Email", { type: "email", pattern: email })}
          {text("phone", "Phone number", { type: "tel", pattern: phone })}
          <Field label="Password" htmlFor="password" required error={errors.password?.message} hint="At least 8 characters with a letter and a number.">
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              aria-invalid={!!errors.password}
              {...register("password", {
                required: REQUIRED,
                minLength: { value: 8, message: "Password must be at least 8 characters" },
                validate: (p) => (/[A-Za-z]/.test(p) && /[0-9]/.test(p)) || "Password needs a letter and a number",
              })}
            />
          </Field>
          <Field label="Confirm password" htmlFor="confirm" required error={errors.confirm?.message}>
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              aria-invalid={!!errors.confirm}
              {...register("confirm", { required: REQUIRED, validate: (c) => c === watch("password") || "Passwords do not match" })}
            />
          </Field>
        </div>
        <Button type="submit" size="lg" className="w-full">
          {isDonor ? "Register as Donor" : "Register as Receiver"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already registered? <Link to="/login" className="text-primary hover:underline">{t("Login")}</Link>
        </p>
      </form>
    </AuthShell>
  );
}
