"use client";

import * as React from "react";
import Link from "next/link";
import { requestPasswordResetAction } from "@/lib/auth/password";
import { AuthShell } from "@/components/auth/auth-shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormError } from "@/components/ui/field";
import { attempt } from "@/lib/attempt";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await attempt(() => requestPasswordResetAction(email));
    setBusy(false);
    if (result.success) setSent(true);
    else setError(result.error ?? "Could not send the link.");
  };

  return (
    <AuthShell eyebrow="Account recovery">
      <Card>
        <CardHeader className="p-8 pb-4">
          <h1 className="font-display text-2xl font-bold text-ink">Reset your password</h1>
        </CardHeader>
        <CardContent className="space-y-5 p-8 pt-4">
          {sent ? (
            <p role="status" className="text-sm text-ink">If that address has an account, a reset link is on its way. Open it on this device.</p>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <FormError>{error}</FormError>
              <Field label="Institutional email" required>
                <Input maxLength={254} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Button type="submit" block loading={busy}>Send reset link</Button>
            </form>
          )}
          <Link href="/login" className="inline-flex min-h-11 items-center text-sm font-medium text-link hover:underline">Back to sign in</Link>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
