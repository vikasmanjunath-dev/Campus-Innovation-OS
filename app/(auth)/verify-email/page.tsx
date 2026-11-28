import { MailCheck, AlertCircle } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Verify your email" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const failed = (await searchParams)?.error === "invalid_token";
  return (
    <AuthShell eyebrow="One last step">
      <Card className="text-center">
        <CardHeader className="items-center gap-3 p-8 pb-4">
          <div className={`flex h-16 w-16 items-center justify-center rounded-[22px] ${failed ? "bg-danger-soft text-danger-ink" : "bg-action/10 text-link"}`}>
            {failed ? <AlertCircle aria-hidden className="h-7 w-7" strokeWidth={1.75} /> : <MailCheck aria-hidden className="h-7 w-7" strokeWidth={1.75} />}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.026em] text-ink">
            {failed ? "That link didn’t work" : "Check your inbox"}
          </h1>
          <CardDescription>
            {failed
              ? "The verification link is invalid or has expired. Sign in to request a new one."
              : "We sent a verification link to your institutional email. Open it to activate your account."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-8 pt-4 text-left">
          {!failed && (
            <ul className="list-disc space-y-1 rounded-lg bg-fill py-4 pl-9 pr-4 text-sm text-ink-2">
              <li>Check your spam folder if it doesn’t arrive in a few minutes.</li>
              <li>Faculty mentor accounts also need department HOD approval.</li>
            </ul>
          )}
          <ButtonLink href="/login" block>
            Continue to sign in
          </ButtonLink>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
