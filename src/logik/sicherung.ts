import { gcm } from "@noble/ciphers/aes.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { scryptAsync } from "@noble/hashes/scrypt.js";

/**
 * Wunsch Testkundschaft: Sicherung für den Handywechsel, ohne Server. Alle Daten der App in einer Datei,
 * mit einem Passwort verschlüsselt (scrypt + AES-256-GCM). Ohne Passwort lässt sich die Datei nicht öffnen,
 * und niemand kann es zurücksetzen.
 */
export const SICHERUNG_FORMAT = "sproessling-sicherung";
export const PASSWORT_MIN = 8;
/** Stark genug gegen Raten, auf einem Handy in wenigen Sekunden. In der Datei vermerkt, damit es später änderbar ist. */
export const KDF_STANDARD = { N: 2 ** 15, r: 8, p: 1 };
/** Grenzen beim Einlesen, damit eine fremde Datei das Handy nicht lahmlegt. */
// QA Q-76: höchstens 64 MB Speicher (128 · N · r), damit eine fremde Datei das Handy nicht überlastet.
const KDF_GRENZE = { N: 2 ** 16, r: 8, p: 1 };
const DATEI_MAX = 2_000_000;

export type Zufall = (n: number) => Uint8Array;
export type SicherungsInhalt = { erstelltAm: string; eintraege: Record<string, string> };

export class SicherungsFehler extends Error {
  constructor(public grund: "passwort" | "format" | "kurz") {
    super(grund);
  }
}

/** Nur ASCII, damit kein TextEncoder/TextDecoder nötig ist (Hermes): Umlaute als \uXXXX im JSON. */
function nachBytes(text: string): Uint8Array {
  const ascii = text.replace(/[\u0080-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
  const b = new Uint8Array(ascii.length);
  for (let i = 0; i < ascii.length; i++) b[i] = ascii.charCodeAt(i);
  return b;
}

function ausBytes(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096));
  return s;
}

/** Passwort als UTF-8 (Umlaute im Passwort gehen auf jedem Gerät gleich). */
function passwortBytes(p: string): Uint8Array {
  const out: number[] = [];
  for (const ch of p.normalize("NFC")) {
    const c = ch.codePointAt(0)!;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return new Uint8Array(out);
}

const schluessel = (passwort: string, salz: Uint8Array, k: { N: number; r: number; p: number }) => scryptAsync(passwortBytes(passwort), salz, { ...k, dkLen: 32 });

export async function verschluesseln(inhalt: SicherungsInhalt, passwort: string, zufall: Zufall, kdf = KDF_STANDARD): Promise<string> {
  if (passwort.length < PASSWORT_MIN) throw new SicherungsFehler("kurz");
  const salz = zufall(16);
  const nonce = zufall(12);
  const k = await schluessel(passwort, salz, kdf);
  const daten = gcm(k, nonce).encrypt(nachBytes(JSON.stringify({ version: 1, ...inhalt })));
  return JSON.stringify({ format: SICHERUNG_FORMAT, version: 1, kdf: { name: "scrypt", ...kdf, salz: bytesToHex(salz) }, nonce: bytesToHex(nonce), daten: bytesToHex(daten) });
}

/** Wirft SicherungsFehler("format") bei einer fremden oder beschädigten Datei, ("passwort") bei falschem Passwort. */
export async function entschluesseln(datei: string, passwort: string): Promise<SicherungsInhalt> {
  let d: { format?: unknown; version?: unknown; kdf?: { name?: unknown; N?: unknown; r?: unknown; p?: unknown; salz?: unknown }; nonce?: unknown; daten?: unknown };
  try {
    if (datei.length > DATEI_MAX) throw new Error();
    d = JSON.parse(datei);
  } catch {
    throw new SicherungsFehler("format");
  }
  const k = d.kdf;
  const zahl = (x: unknown, max: number) => typeof x === "number" && Number.isInteger(x) && x >= 1 && x <= max;
  const hex = (x: unknown) => typeof x === "string" && /^([0-9a-f]{2})+$/.test(x);
  if (d.format !== SICHERUNG_FORMAT || d.version !== 1 || !k || k.name !== "scrypt" || !zahl(k.N, KDF_GRENZE.N) || !zahl(k.r, KDF_GRENZE.r) || !zahl(k.p, KDF_GRENZE.p) || !hex(k.salz) || !hex(d.nonce) || !hex(d.daten)) {
    throw new SicherungsFehler("format");
  }
  const schl = await schluessel(passwort, hexToBytes(k.salz as string), { N: k.N as number, r: k.r as number, p: k.p as number });
  let klar: Uint8Array;
  try {
    klar = gcm(schl, hexToBytes(d.nonce as string)).decrypt(hexToBytes(d.daten as string));
  } catch {
    throw new SicherungsFehler("passwort");
  }
  try {
    const inhalt = JSON.parse(ausBytes(klar)) as { version?: unknown; erstelltAm?: unknown; eintraege?: unknown };
    if (inhalt.version !== 1 || typeof inhalt.erstelltAm !== "string" || !inhalt.eintraege || typeof inhalt.eintraege !== "object") throw new Error();
    const eintraege: Record<string, string> = {};
    for (const [s, w] of Object.entries(inhalt.eintraege as Record<string, unknown>)) if (typeof w === "string") eintraege[s] = w;
    return { erstelltAm: inhalt.erstelltAm, eintraege };
  } catch {
    throw new SicherungsFehler("format");
  }
}

/** Dateiname ohne Angaben zur Person: nur App und Datum. */
export function sicherungsDateiname(jetzt: Date): string {
  const z = (n: number) => String(n).padStart(2, "0");
  return `sproessling-sicherung-${jetzt.getFullYear()}-${z(jetzt.getMonth() + 1)}-${z(jetzt.getDate())}.sproessling`;
}
