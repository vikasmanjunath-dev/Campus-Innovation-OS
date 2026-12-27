"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Building2 } from "lucide-react";
import { signupSchema, type SignupInput } from "@/lib/validation/auth";
import { getSignupDepartmentsAction, signUpAction } from "@/lib/auth/actions";
import { SITE } from "@/lib/site";
import { AuthShell } from "@/components/auth/auth-shell";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Field, FormError } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const PILOT_INSTITUTION_ID = "a0000000-0000-0000-0000-000000000001";
const PILOT_DEPARTMENT_ID = "b0000000-0000-0000-0000-000000000001";

const ROLE_OPTIONS = [
  { value: "student" as const, title: "Student builder", hint: "Submit projects & evidence" },
  { value: "mentor" as const, title: "Faculty mentor", hint: "Needs HOD approval" },
];

/** A handle within the 30 character limit, never ending in a hyphen. */
function handleFrom(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30).replace(/(^-|-$)/g, "");
}

export default function SignUpPage() {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, dirtyFields },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
      displayName: "",
      role: "student",
      institutionId: PILOT_INSTITUTION_ID,
      departmentId: PILOT_DEPARTMENT_ID,
      slug: "",
    },
  });

  const [departments, setDepartments] = React.useState<{ id: string; institution_id: string; name: string }[]>([]);
  const [departmentsFailed, setDepartmentsFailed] = React.useState(false);
  React.useEffect(() => {
    getSignupDepartmentsAction().then(setDepartments).catch(() => setDepartmentsFailed(true));
  }, []);

  const selectedRole = useWatch({ control, name: "role" });
  const displayName = useWatch({ control, name: "displayName" });
  const departmentId = useWatch({ control, name: "departmentId" });
  const slugTouched = !!dirtyFields.slug;

  // Suggest a handle from the name, but never overwrite one the user typed themselves.
  React.useEffect(() => {
    if (!displayName || slugTouched) return;
    const generated = handleFrom(displayName);
    setValue("slug", generated, { shouldValidate: false });
  }, [displayName, slugTouched, setValue]);

  const onSubmit = async (data: SignupInput) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const result = await signUpAction(data);
      if (result.success && result.redirectTo) {
        router.push(result.redirectTo);
      } else {
        // Success keeps the button busy until the next page takes over.
        setIsLoading(false);
        setServerError(result.error || "We couldn’t complete your registration. Please review your details and try again.");
      }
    } catch {
      setIsLoading(false);
      setServerError("Something went wrong on our side. Please try again in a moment.");
    }
  };

  return (
    <AuthShell eyebrow="Pilot cohort registration" width="lg">
      <Card>
        <CardHeader className="gap-2 p-8 pb-4">
          <h1 className="font-display text-3xl font-bold tracking-[-0.026em] text-ink">Join the innovation pilot</h1>
          <CardDescription>Create your institutional account. Profiles are private until a mentor verifies your work.</CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-4">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FormError>{serverError}</FormError>

            <Field label="Full name" error={errors.displayName?.message} required>
              <Input maxLength={60} autoComplete="name" placeholder="Aarav Sharma" {...register("displayName")} />
            </Field>

            <Field label="Institutional email" error={errors.email?.message} required>
              <Input maxLength={254} type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder={SITE.emailPlaceholder} {...register("email")} />
            </Field>

            <Field label="Password" hint="At least 8 characters." error={errors.password?.message} required>
              <PasswordInput autoComplete="new-password" {...register("password")} />
            </Field>

            <Field label="Public profile handle" hint="Your public page will live at /u/your-handle." error={errors.slug?.message} required>
              <Input maxLength={30} autoCapitalize="none" spellCheck={false} placeholder="aarav-sharma" {...register("slug")} />
            </Field>

            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-ink">Institutional role</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {ROLE_OPTIONS.map((o) => {
                  const selected = selectedRole === o.value;
                  return (
                    <label
                      key={o.value}
                      className={cn(
                        "relative flex min-h-[64px] cursor-pointer items-center justify-between gap-3 rounded-lg p-4 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-action",
                        selected ? "bg-action/10 shadow-[inset_0_0_0_1.5px_rgb(var(--action))]" : "bg-surface shadow-[inset_0_0_0_1px_var(--hairline)] hover:bg-fill"
                      )}
                    >
                      <input type="radio" value={o.value} className="sr-only" {...register("role")} />
                      <span>
                        <span className="block text-sm font-semibold text-ink">{o.title}</span>
                        <span className="block text-xs text-ink/75">{o.hint}</span>
                      </span>
                      {selected && <CheckCircle2 aria-hidden className="h-5 w-5 shrink-0 text-link" strokeWidth={1.75} />}
                    </label>
                  );
                })}
              </div>
              {errors.role?.message && <p role="alert" className="text-xs font-medium text-danger-ink">{errors.role.message}</p>}
            </fieldset>

            {departmentsFailed && (
              <p role="alert" className="text-sm text-danger-ink">
                Could not load the department list. Refresh before signing up so you join the right department.
              </p>
            )}
            {departments.length > 1 ? (
              <Field label="Department" required>
                <Select
                  value={departmentId}
                  onChange={(e) => {
                    const chosen = departments.find((d) => d.id === e.target.value);
                    if (!chosen) return;
                    setValue("departmentId", chosen.id);
                    setValue("institutionId", chosen.institution_id);
                  }}
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </Select>
              </Field>
            ) : (
              <div className="flex items-start gap-3 rounded-lg bg-fill p-4">
                <Building2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ink-2" strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-medium text-ink">{SITE.campusName}</p>
                  <p className="text-xs text-ink-2">{SITE.department}. Pilot scope is limited to this department.</p>
                </div>
              </div>
            )}

            <Button type="submit" block loading={isLoading}>
              {isLoading ? "Creating account…" : "Create account"}
            </Button>
            <p className="text-center text-sm text-ink-2">
              Before you join, read the{" "}
              <Link href="/privacy" target="_blank" className="inline-flex min-h-11 items-center font-medium text-link underline underline-offset-4">
                privacy notice (draft)
              </Link>{" "}
              and{" "}
              <Link href="/terms" target="_blank" className="inline-flex min-h-11 items-center font-medium text-link underline underline-offset-4">
                terms of use (draft)
              </Link>
            </p>
          </form>

          <p className="mt-6 text-center text-sm text-ink-2">
            Already have an account?{" "}
            <Link href="/login" className="inline-flex min-h-11 items-center font-medium text-link hover:underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
