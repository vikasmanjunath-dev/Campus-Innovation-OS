import { getAuthorizedEvidenceSignedUrl } from "@/lib/profile/actions";

/**
 * Opens one evidence file in a new tab and returns an error message, or null when it opened.
 * The tab is opened during the click: browsers block windows opened after waiting.
 */
export async function openEvidence(fileId: string): Promise<string | null> {
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;
  try {
    const res = await getAuthorizedEvidenceSignedUrl(fileId);
    if (res.signedUrl) {
      if (tab) tab.location.href = res.signedUrl;
      else window.location.assign(res.signedUrl);
      return null;
    }
    tab?.close();
    return res.error || "Could not open the file.";
  } catch {
    tab?.close();
    return "Could not open the file.";
  }
}
