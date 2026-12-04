import { z } from "zod";

export const prefix = "atoms-matter:v2:";
const envelope = z.object({ version: z.literal(2), value: z.unknown() });

export function readStored(key: string) {
  const raw = localStorage.getItem(key);
  return raw === null ? null : envelope.parse(JSON.parse(raw)).value;
}
export function writeStored(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify({ version: 2, value }));
}
export function storageKeys() {
  return Object.keys(localStorage).filter((key) => key.startsWith(prefix));
}
export function downloadLocal(
  name: string,
  value: string,
  mime = "text/plain",
) {
  const url = URL.createObjectURL(new Blob([value], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
