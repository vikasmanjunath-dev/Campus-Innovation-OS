"use client";

import * as React from "react";
import { WAITLIST } from "@/lib/landing-content";
import { AUDIENCES, AUDIENCE_META, type Audience } from "@/lib/scene/score";
import { cn } from "@/lib/utils";
import { useAudience } from "./landing-root";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Waitlist form, one role per audience. Email + role required, college optional. Honeypot field is hidden. */
export function WaitlistForm() {
  const audience = useAudience();
  const [role, setRole] = React.useState<Audience>(audience);
  const [touchedRole, setTouchedRole] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [college, setCollege] = React.useState("");
  const [trap, setTrap] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  const [state, setState] = React.useState<"idle" | "sending" | "done" | "fail">("idle");
  const [msg, setMsg] = React.useState("");

  // Follow the audience switch until the person picks a role themselves.
  React.useEffect(() => {
    if (!touchedRole) setRole(audience);
  }, [audience, touchedRole]);

  const check = (v: string) => (!v.trim() ? WAITLIST.empty : EMAIL.test(v.trim()) ? null : WAITLIST.invalid);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bad = check(email);
    setErr(bad);
    if (bad) return document.getElementById("wl-email")?.focus();
    setState("sending");
    try {
      const r = await fetch("/api/waitlist", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, role, college, website: trap }) });
      const j = (await r.json()) as { ok: boolean; error?: string; fields?: Record<string, string> };
      if (!r.ok || !j.ok) {
        if (j.fields?.email) setErr(j.fields.email);
        setMsg(j.error ?? WAITLIST.error);
        return setState("fail");
      }
      setMsg(WAITLIST.success(AUDIENCE_META[role].label.toLowerCase()));
      setState("done");
    } catch {
      setMsg(WAITLIST.error);
      setState("fail");
    }
  }

  const input = "mt-1.5 min-h-12 w-full rounded-xl bg-surface px-4 text-base text-ink shadow-[inset_0_0_0_1px_var(--hairline)] placeholder:text-ink-2";
  return (
    <div className="max-w-xl">
      {state === "done" ? (
        <p role="status" className="rounded-3xl bg-success-soft p-6 text-lg font-medium text-ink">{msg}</p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label="Join the waitlist">
          <fieldset>
            <legend className="text-sm font-medium text-ink">I am a</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {AUDIENCES.map((a) => (
                <label key={a} className={cn("flex min-h-11 cursor-pointer items-center rounded-full px-5 text-sm font-medium shadow-[inset_0_0_0_1px_var(--hairline)] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-action", role === a ? "bg-inverse text-on-inverse" : "text-ink hover:bg-fill")}>
                  <input type="radio" name="role" value={a} checked={role === a} onChange={() => { setRole(a); setTouchedRole(true); }} className="sr-only" />
                  {AUDIENCE_META[a].label}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="wl-email" className="text-sm font-medium text-ink">Email</label>
            <input id="wl-email" type="email" inputMode="email" autoComplete="email" spellCheck={false} className={cn(input, err && "shadow-[inset_0_0_0_2px_rgb(var(--danger-ink))]")} placeholder="name@college.edu" value={email} aria-invalid={!!err} aria-describedby={err ? "wl-email-err" : undefined} onChange={(e) => { setEmail(e.target.value); if (err) setErr(check(e.target.value)); }} onBlur={() => email && setErr(check(email))} />
            {err && <p id="wl-email-err" role="alert" className="mt-1.5 text-sm font-medium text-danger-ink">{err}</p>}
          </div>
          <div>
            <label htmlFor="wl-college" className="text-sm font-medium text-ink">College <span className="font-normal text-ink-2">(optional)</span></label>
            <input id="wl-college" autoComplete="organization" maxLength={120} className={input} value={college} onChange={(e) => setCollege(e.target.value)} />
          </div>
          {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
          </div>
          <button type="submit" disabled={state === "sending"} className="inline-flex min-h-12 items-center rounded-full bg-action px-7 text-base font-semibold text-on-action transition-colors hover:bg-action-hover disabled:opacity-60">
            {state === "sending" ? "Saving…" : "Join the waitlist"}
          </button>
          <p className="text-sm text-ink-2">{WAITLIST.fine}</p>
          <p role="alert" className="text-sm font-medium text-danger-ink empty:hidden">{state === "fail" ? msg : ""}</p>
        </form>
      )}
    </div>
  );
}
