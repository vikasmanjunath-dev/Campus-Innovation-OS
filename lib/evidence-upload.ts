import { createClient } from "@/lib/supabase/client";
import { isDemoMode } from "@/lib/site";

/**
 * Uploads to the private `evidence` bucket from the browser and returns the stored path.
 * The first folder must be the user's id (storage policy). Demo mode stores nothing.
 */
export async function uploadEvidence(file: File, folder: string): Promise<string> {
  const name = `${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
  if (isDemoMode) return `evidence/${folder}/${name}`;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in again to upload evidence.");

  const path = `${user.id}/${folder}/${name}`;
  const { error } = await supabase.storage.from("evidence").upload(path, file, { contentType: file.type });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

/** Best-effort removal of files whose submission failed. The database refuses files a record refers to. */
export async function removeEvidence(paths: string[]): Promise<void> {
  if (isDemoMode || !paths.length) return;
  await createClient().storage.from("evidence").remove(paths).catch(() => {});
}

/** Unique storage path for a picked file. */
export function evidencePath(folder: string, fileName: string) {
  return `evidence/${folder}/${Date.now()}-${fileName}`;
}
