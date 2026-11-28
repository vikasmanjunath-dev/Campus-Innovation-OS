"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validation/auth";
import { signInAction } from "@/lib/auth/actions";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { SITE } from "@/lib/site";
import { AuthShell } from "@/components/auth/auth-shell";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Field, FormError } from "@/components/ui/field";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched", // inline validation on blur, then live
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const result = await signInAction(data);
      if (result.success && result.redirectTo) {
        // Honour the page the user was trying to reach (set by middleware), but only if it is a safe in-app path.
        const wanted = searchParams.get("redirectTo");
        router.push(wanted ? safeRedirectPath(wanted, result.redirectTo) : result.redirectTo);
      } else {
        setServerError(result.error || "We couldn’t sign you in. Check your email and password and try again.");
      }
    } catch {
      setServerError("Something went wrong on our side. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="gap-2 p-8 pb-4">
        <h1 className="font-display text-3xl font-bold tracking-[-0.026em] text-ink">Welcome back</h1>
        <CardDescription>Sign in to your builder, mentor or department workspace.</CardDescription>
      </CardHeader>
      <CardContent className="p-8 pt-4">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FormError>{serverError}</FormError>

          <Field label="Institutional email" error={errors.email?.message} required>
            <Input type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder={SITE.emailPlaceholder} {...register("email")} />
          </Field>

          <Field label="Password" error={errors.password?.message} required>
            <PasswordInput autoComplete="current-password" placeholder="Your password" {...register("password")} />
          </Field>

          <Button type="submit" block loading={isLoading}>
            {isLoading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 flex items-start gap-2 rounded-lg bg-fill p-3 text-xs text-ink-2">
          <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>
            Your role is resolved on the server from your department membership.{" "}
            <Link href="/forgot-password" className="font-medium text-link hover:underline">Forgot your password?</Link>
          </span>
        </p>

        <p className="mt-6 text-center text-sm text-ink-2">
          New to the pilot?{" "}
          <Link href="/signup" className="inline-flex min-h-11 items-center font-medium text-link hover:underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <AuthShell eyebrow="Sign in to your verified innovation record">
      <React.Suspense
        fallback={
          <Card className="p-8" role="status" aria-label="Loading sign in">
            <div className="skeleton h-8 w-1/2" />
            <div className="skeleton mt-6 h-12" />
            <div className="skeleton mt-4 h-12" />
          </Card>
        }
      >
        <LoginForm />
      </React.Suspense>
    </AuthShell>
  );
}
