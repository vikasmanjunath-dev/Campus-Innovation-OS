"use client";

import * as React from "react";
import Link from "next/link";
import { updatePasswordAction } from "@/lib/auth/password";
import { AuthShell } from "@/components/auth/auth-shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Field, FormError } from "@/components/ui/field";
import { attempt } from "@/lib/attempt";

export default function ResetPasswordPage() {
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await attempt(() => updatePasswordAction(password));
    setBusy(false);
    if (result.success) setDone(true);
    else setError(result.error ?? "Could not change the password.");
  };

  return (
    <AuthShell eyebrow="Account recovery">
      <Card>
        <CardHeader className="p-8 pb-4">
          <h1 className="font-display text-2xl font-bold text-ink">Choose a new password</h1>
        </CardHeader>
        <CardContent className="space-y-5 p-8 pt-4">
          {done ? (
            <p role="status" className="text-sm text-ink">
              Password changed. <Link href="/dashboard/student" className="text-link hover:underline">Open your workspace</Link>
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <FormError>{error}</FormError>
              <Field label="New password" hint="At least 8 characters." required>
                <PasswordInput autoComplete="new-password" value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} />
              </Field>
              <Button type="submit" block loading={busy}>Save password</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </AuthShell>
  );
}
