/** Saves text the page already has as a file. Browser only. */
export function downloadText(filename: string, text: string, type: string) {
  // The byte order mark makes Excel read a spreadsheet file as UTF-8, so names keep their accents and scripts.
  const body = type.startsWith("text/csv") && !text.startsWith("\uFEFF") ? `\uFEFF${text}` : text;
  const url = URL.createObjectURL(new Blob([body], { type }));
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
}
