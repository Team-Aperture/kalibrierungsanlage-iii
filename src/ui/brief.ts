/**
 * The back of the page. For players there is nothing here. Whoever opens the page's source
 * finds a note, and whoever does what it says can open a letter from the browser's console:
 * two words, one from the back and one from the front. AES-GCM, and the key is only in the
 * reader's head.
 */

import { BRIEF } from '../content/brief';

/** A sheet as the reader shows it: title and rows. */
export type Bogen = [titel: string, zeilen: string[]];
export interface Siegel {
  salz: string;
  iv: string;
  inhalt: string;
}

const RUNDEN = 600_000;
const zuText = (b: Uint8Array): string => btoa(String.fromCharCode(...b));
const zuBytes = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** Spaces, capitals and umlauts must not decide whether somebody was right. */
export const nurBuchstaben = (s: string): string =>
  s.toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ẞ/g, 'SS').replace(/[^A-Z]/g, '');

async function schluessel(wort: string, salz: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const roh = await crypto.subtle.importKey('raw', new TextEncoder().encode(wort), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: RUNDEN }, roh, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function versiegeln(boegen: Bogen[], woerter: string[]): Promise<Siegel> {
  const salz = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const inhalt = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await schluessel(woerter.map(nurBuchstaben).join(''), salz), new TextEncoder().encode(JSON.stringify(boegen)));
  return { salz: zuText(salz), iv: zuText(iv), inhalt: zuText(new Uint8Array(inhalt)) };
}

/** The sheets of the letter, or null if the words are wrong. Which of the two comes first doesn't matter. */
export async function oeffnen(woerter: string[], brief: Siegel = BRIEF): Promise<Bogen[] | null> {
  const sauber = woerter.map(nurBuchstaben);
  for (const wort of new Set([sauber.join(''), sauber.slice().reverse().join('')])) {
    try {
      const klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: zuBytes(brief.iv) }, await schluessel(wort, zuBytes(brief.salz)), zuBytes(brief.inhalt));
      return JSON.parse(new TextDecoder().decode(klar)) as Bogen[];
    } catch {
      // Wrong words. That is all anybody gets to know.
    }
  }
  return null;
}

const SCHILD = 'background:#f3f1ea;color:#2c6b52;border:2px solid #2c6b52;border-radius:12px;padding:3px 10px;font:bold 14px monospace';

/** Puts the letter where only the console finds it. `zeigen` lays the opened sheets on the screen. */
export function briefHinlegen(zeigen: (boegen: Bogen[]) => void): void {
  const sagen = (wort: string, rest: string): void => console.info(`%c${wort}%c  ${rest}`, SCHILD, '');
  (window as unknown as { bw: (...woerter: unknown[]) => void }).bw = (...woerter) => {
    const w = woerter.map(String).filter((x) => nurBuchstaben(x));
    if (!w.length) return sagen('HINTEN', 'Zwei Wörter, bitte. Welche, steht ganz oben im Quelltext dieser Seite.');
    if (!crypto?.subtle) return sagen('SCHADE', 'Dieser Browser kann keine Briefe öffnen. Über https:// geht es.');
    void oeffnen(w).then((boegen) => {
      if (!boegen) return sagen('NEIN.', 'Fast.');
      sagen('DANKE!', 'Der Brief liegt vorn auf dem Bildschirm.');
      zeigen(boegen);
    });
  };
  sagen('b. w.', 'Hier hinten liegt ein Brief. Wie man ihn aufmacht, steht ganz oben im Quelltext dieser Seite.');
}
