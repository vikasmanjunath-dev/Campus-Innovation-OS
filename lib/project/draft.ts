import type { ProjectCreationInput } from "@/lib/validation/project";

/**
 * The unsent "new project" form, kept on this device per account: college computers are shared,
 * so one person's unsent idea must never open in the next person's form.
 */
const PREFIX = "campus_project_draft_v1";
const keyFor = (userId: string) => `${PREFIX}:${userId}`;

export function readDraft(userId: string): Partial<ProjectCreationInput> | null {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as Partial<ProjectCreationInput>) : null;
  } catch {
    return null;
  }
}

/** False when the browser refuses storage, so the form does not claim to have saved. */
export function writeDraft(userId: string, values: unknown): boolean {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(values));
    return true;
  } catch {
    return false;
  }
}

export function removeDraft(userId: string): void {
  try {
    localStorage.removeItem(keyFor(userId));
  } catch {
    /* storage blocked */
  }
}

/** On sign out. Also removes the older draft that was not tied to any account. */
export function clearDrafts(): void {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key);
  } catch {
    /* storage blocked */
  }
}
