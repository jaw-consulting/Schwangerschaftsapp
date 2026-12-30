import * as DocumentPicker from "expo-document-picker";

/** Web: als Download anbieten. */
export async function sicherungTeilen(text: string, dateiname: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([text], { type: "application/octet-stream" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function sicherungWaehlen(): Promise<string | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: "*/*" });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  if (a.file) return a.file.text();
  return (await fetch(a.uri)).text();
}
