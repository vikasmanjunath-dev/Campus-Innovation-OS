"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { attempt } from "@/lib/attempt";
import { updateInstitutionAction, type InstitutionRow } from "@/lib/admin/institutions";

function InstitutionForm({ institution }: { institution: InstitutionRow }) {
  const router = useRouter();
  const [name, setName] = React.useState(institution.name);
  const [domains, setDomains] = React.useState((institution.allowed_email_domains ?? []).join(", "));
  const [publicAllowed, setPublicAllowed] = React.useState(institution.public_profiles_allowed);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null);
  const id = React.useId();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const result = await attempt(() => updateInstitutionAction({ id: institution.id, name, domains, publicAllowed }));
    setBusy(false);
    setMessage(result.success ? { ok: true, text: "Institution saved." } : { ok: false, text: result.error ?? "Could not save." });
    if (result.success) router.refresh();
  };

  return (
    <form onSubmit={save} className="space-y-3 rounded-xl border border-hairline bg-surface p-4 text-sm text-ink">
      <h2 className="font-semibold">Institution</h2>
      <label htmlFor={`${id}-name`} className="block">Institution name</label>
      <Input maxLength={120} id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} />
      <label htmlFor={`${id}-domains`} className="block">Allowed sign-up email domains</label>
      <Input maxLength={500} id={`${id}-domains`} value={domains} onChange={(e) => setDomains(e.target.value)} placeholder="college.edu" aria-describedby={`${id}-help`} />
      <p id={`${id}-help`} className="text-xs text-ink-2">Leave empty to allow any address. A wrong domain stops new people signing up.</p>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={publicAllowed} onChange={(e) => setPublicAllowed(e.target.checked)} />
        Signed-out visitors may see public profiles and work
      </label>
      <p className="text-xs text-ink-2">Turning this off hides them from visitors. Nothing is deleted and people keep their own settings.</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" type="submit" loading={busy}>Update institution</Button>
        {message && <span role={message.ok ? "status" : "alert"}>{message.text}</span>}
      </div>
    </form>
  );
}

export function InstitutionSettings({ institutions }: { institutions: InstitutionRow[] }) {
  return (
    <>
      {institutions.map((i) => (
        <InstitutionForm key={i.id} institution={i} />
      ))}
    </>
  );
}
