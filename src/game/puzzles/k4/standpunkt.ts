/**
 * KAPITEL 4 · RÄTSEL 4 „Standpunkt“ (pure logic). Where did the photographer stand? On a photo
 * some things stand exactly in front of others. On the floor plan, a string through two such
 * things runs right through the place the picture was taken from, and where two strings cross,
 * somebody once stood. A string can also go round by the mirror; it bounces off like light.
 */

export interface Punkt {
  x: number;
  y: number;
}

export type DingArt = 'kiste' | 'lampe' | 'eimer' | 'leiter' | 'fass' | 'pult' | 'schild' | 'pflanze' | 'rohr' | 'noten' | 'staender' | 'turm' | 'kurbeln' | 'leise';

export interface Ding extends Punkt {
  id: DingArt;
  /** Out of the picture, so the photo only shows it in the mirror. */
  nurSpiegel?: boolean;
}

/** On the photo `vorn` stands exactly in front of `hinten` (or of its reflection). */
export interface Deckung {
  vorn: DingArt;
  hinten: DingArt;
  spiegel?: boolean;
}

export interface Raum {
  id: string;
  /** Floor tiles; the photographer stands in the middle of one. */
  w: number;
  h: number;
  dinge: readonly Ding[];
  /** The mirror hangs on the back wall (y = −1/2) and reaches from x0 to x1. */
  spiegel?: { x0: number; x1: number };
  /** Where the photographer stood. */
  ort: Punkt;
  deckung: readonly Deckung[];
}

/** A string between two things, straight or round by the mirror. */
export interface Schnur {
  a: DingArt;
  b: DingArt;
  spiegel?: boolean;
}

export const WAND = -0.5;
const EPS = 1e-9;

export const ding = (r: Raum, id: string): Ding => r.dinge.find((d) => d.id === id)!;
/** The place where a reflection seems to stand: as far behind the mirror as the thing is in front. */
export const spiegelbild = (p: Punkt): Punkt => ({ x: p.x, y: 2 * WAND - p.y });
/** Where a thing seems to be on the photo. */
export const schein = (d: Ding): Punkt => (d.nurSpiegel ? spiegelbild(d) : { x: d.x, y: d.y });

const kreuz = (o: Punkt, a: Punkt, b: Punkt): number => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** Where the line of sight from `o` to the reflection of `p` meets the wall with the mirror. */
export const knick = (o: Punkt, p: Punkt): number => o.x + ((p.x - o.x) * (o.y - WAND)) / (o.y - WAND + (p.y - WAND));

export const imSpiegel = (r: Raum, o: Punkt, p: Punkt): boolean => !!r.spiegel && knick(o, p) >= r.spiegel.x0 - EPS && knick(o, p) <= r.spiegel.x1 + EPS;

/** Seen from `o`, one thing stands exactly in front of the other (or of its reflection). */
export function deckt(r: Raum, o: Punkt, d: Deckung): boolean {
  const p = ding(r, d.vorn);
  const h = ding(r, d.hinten);
  if (d.spiegel && !imSpiegel(r, o, h)) return false;
  const q = d.spiegel ? spiegelbild(h) : h;
  if (Math.abs(kreuz(o, p, q)) > EPS) return false;
  const dp = Math.hypot(p.x - o.x, p.y - o.y);
  const dq = Math.hypot(q.x - o.x, q.y - o.y);
  return (p.x - o.x) * (q.x - o.x) + (p.y - o.y) * (q.y - o.y) > 0 && dp < dq;
}

export const frei = (r: Raum, p: Punkt): boolean => p.x >= 0 && p.y >= 0 && p.x < r.w && p.y < r.h && !r.dinge.some((d) => d.x === p.x && d.y === p.y);

/** How many of the photo's coincidences a picture from here would show. */
export const treffer = (r: Raum, p: Punkt): number => r.deckung.filter((d) => deckt(r, p, d)).length;
/** From here the picture looks exactly like the photo. */
export const gleich = (r: Raum, p: Punkt): boolean => frei(r, p) && treffer(r, p) === r.deckung.length;

/** Every tile from which the photo could have been taken. */
export function orte(r: Raum): Punkt[] {
  const out: Punkt[] = [];
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (gleich(r, { x, y })) out.push({ x, y });
  return out;
}

/** Bearing from `o`: 0 straight ahead (to the back wall), positive to the right; and the distance. */
export const peilung = (o: Punkt, p: Punkt): { winkel: number; weit: number } => ({ winkel: Math.atan2(p.x - o.x, o.y - p.y), weit: Math.hypot(p.x - o.x, p.y - o.y) });

/** Runs from `p` through `q` until it meets a wall of the room. */
function bisWand(r: Raum, p: Punkt, q: Punkt): Punkt {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  let t = Infinity;
  if (dx > EPS) t = Math.min(t, (r.w - 0.5 - p.x) / dx);
  if (dx < -EPS) t = Math.min(t, (-0.5 - p.x) / dx);
  if (dy > EPS) t = Math.min(t, (r.h - 0.5 - p.y) / dy);
  if (dy < -EPS) t = Math.min(t, (WAND - p.y) / dy);
  return { x: p.x + dx * t, y: p.y + dy * t };
}

/** The whole string over the plan: two points, or three with the mirror. Null if it misses the mirror. */
export function schnurWeg(r: Raum, s: Schnur): Punkt[] | null {
  const a = ding(r, s.a);
  const b = ding(r, s.b);
  if (!s.spiegel) return [bisWand(r, b, a), bisWand(r, a, b)];
  const k = { x: knick(a, b), y: WAND };
  if (!r.spiegel || k.x < r.spiegel.x0 - EPS || k.x > r.spiegel.x1 + EPS) return null;
  return [bisWand(r, k, a), k, bisWand(r, k, b)];
}

/** Does the string run through the middle of a tile? */
export function liegtAuf(r: Raum, s: Schnur, p: Punkt): boolean {
  const w = schnurWeg(r, s);
  if (!w) return false;
  for (let i = 1; i < w.length; i++) {
    const [u, v] = [w[i - 1], w[i]];
    const l = Math.hypot(v.x - u.x, v.y - u.y);
    const t = ((p.x - u.x) * (v.x - u.x) + (p.y - u.y) * (v.y - u.y)) / (l * l);
    if (t >= -EPS && t <= 1 + EPS && Math.abs(kreuz(u, v, p)) / l < 1e-6) return true;
  }
  return false;
}

export const SCHNUERE = 3;
export const gueltigerOrt = (r: Raum, v: unknown): v is Punkt => typeof v === 'object' && v !== null && Number.isInteger((v as Punkt).x) && Number.isInteger((v as Punkt).y) && frei(r, v as Punkt);
export const gueltigeSchnur = (r: Raum, v: unknown): v is Schnur => {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Schnur;
  return s.a !== s.b && [s.a, s.b].every((id) => r.dinge.some((d) => d.id === id)) && (s.spiegel === undefined || (s.spiegel === true && schnurWeg(r, s) !== null));
};
export const gueltigeSchnuere = (r: Raum, v: unknown): v is Schnur[] => Array.isArray(v) && v.length <= SCHNUERE && v.every((s) => gueltigeSchnur(r, s));

// ---------------------------------------------------------------- the three photos

/** The stage in Kammer 04: this plan is the real room (`content/rooms/k4.layout.ts` reads it). */
export const BUEHNE: Raum = {
  id: 'kammer',
  w: 12,
  h: 9,
  dinge: [
    { id: 'leise', x: 2, y: 3 },
    { id: 'noten', x: 4, y: 1 },
    { id: 'leiter', x: 8, y: 3 },
    { id: 'kurbeln', x: 11, y: 1 },
    { id: 'turm', x: 10, y: 4 },
    { id: 'eimer', x: 8, y: 6 },
    { id: 'staender', x: 0, y: 6, nurSpiegel: true },
  ],
  spiegel: { x0: 2.5, x1: 4.5 },
  ort: { x: 7, y: 7 },
  deckung: [
    { vorn: 'eimer', hinten: 'turm' },
    { vorn: 'noten', hinten: 'staender', spiegel: true },
  ],
};

export const RAEUME: Raum[] = [
  {
    id: 'probe',
    w: 9,
    h: 7,
    dinge: [
      { id: 'kiste', x: 3, y: 2 },
      { id: 'lampe', x: 1, y: 0 },
      { id: 'eimer', x: 7, y: 2 },
      { id: 'leiter', x: 8, y: 1 },
    ],
    ort: { x: 5, y: 4 },
    deckung: [
      { vorn: 'kiste', hinten: 'lampe' },
      { vorn: 'eimer', hinten: 'leiter' },
    ],
  },
  {
    id: 'sektor',
    w: 12,
    h: 9,
    dinge: [
      { id: 'fass', x: 4, y: 5 },
      { id: 'leiter', x: 2, y: 2 },
      { id: 'pult', x: 7, y: 5 },
      { id: 'schild', x: 8, y: 2 },
      { id: 'lampe', x: 3, y: 1 },
      { id: 'pflanze', x: 9, y: 5 },
      { id: 'rohr', x: 1, y: 3 },
      { id: 'eimer', x: 6, y: 1 },
    ],
    ort: { x: 6, y: 8 },
    deckung: [
      { vorn: 'fass', hinten: 'leiter' },
      { vorn: 'pult', hinten: 'schild' },
    ],
  },
  BUEHNE,
];
