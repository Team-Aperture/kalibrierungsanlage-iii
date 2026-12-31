/**
 * Chapter-4 state: defaults and validation of untrusted saved data. As in the chapters
 * before, every board is checked with its own rules, so a hand-edited or half-written save
 * always ends up on a position that can really be reached.
 */

import { WIMPEL } from '../game/puzzles/k4/girlande';
import { gueltigeKlammern, leer as leereLeine, LEINEN } from '../game/puzzles/k4/leine';
import { anfang as bodenAnfang, BOEDEN, gueltigerStand } from '../game/puzzles/k4/bremsweg';
import { BUEHNE, gueltigerOrt, gueltigeSchnuere, RAEUME, type Punkt, type Raum, type Schnur } from '../game/puzzles/k4/standpunkt';
import { gueltigeWahl, PRUEFUNGEN } from '../game/puzzles/k4/stichprobe';
import { gueltig, leer, REIHEN } from '../game/puzzles/k4/versteck';
import { anfang as hangAnfang, gueltigerHang, WAENDE } from '../game/puzzles/k4/zweiseiten';
import { anfang as stockAnfang, gueltigeFalten, STOECKE } from '../game/puzzles/k4/zollstock';
import type { K4Data } from './types';

/** Things that are worth a look from behind. */
export const RUECKSEITEN = ['saeule', 'palme', 'plakat', 'hinweisschild', 'textkasten', 'zeiger', 'knopf', 'spiegel', 'uhr'] as const;
export type RueckId = (typeof RUECKSEITEN)[number];
export const FUER_WEN = ['spieler3', 'naechste', 'uns'] as const;
export type FuerWen = (typeof FUER_WEN)[number];

/** The board in the Wartungssektor has the first two photos; the third one waits on the stage. */
export const SEKTOR_RUNDEN = RAEUME.length - 1;

export function defaultK4(): K4Data {
  return {
    versteck: { round: 0, plaetze: leer(REIHEN[0]), solved: false, help: 0 },
    stichprobe: { round: 0, wahl: [], solved: false, help: 0 },
    zollstock: { round: 0, falten: stockAnfang(STOECKE[0]), solved: false, help: 0 },
    standpunkt: { round: 0, schnuere: [], ort: null, solved: false, help: 0 },
    kreuz: { schnuere: [], ort: null, solved: false, help: 0 },
    zwei: { round: 0, hang: hangAnfang(WAENDE[0]), solved: false, help: 0 },
    bremsweg: { round: 0, stand: bodenAnfang(BOEDEN[0]), zuege: 0, solved: false, help: 0 },
    leine: { round: 0, klammern: leereLeine(LEINEN[0]), solved: false, help: 0 },
    girlande: { round: 0, solved: false, help: 0 },
    rueckseiten: [],
    fuerWen: null,
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const int = (v: unknown, max: number) => (Number.isInteger(v) ? Math.max(0, Math.min(max, v as number)) : 0);
const schnuere = (r: Raum, v: unknown): Schnur[] => (gueltigeSchnuere(r, v) ? v.map((s) => (s.spiegel ? { a: s.a, b: s.b, spiegel: true } : { a: s.a, b: s.b })) : []);
const ort = (r: Raum, v: unknown): Punkt | null => (gueltigerOrt(r, v) ? { x: v.x, y: v.y } : null);

export function validateK4(raw: unknown): K4Data {
  const k = defaultK4();
  if (!isObj(raw)) return k;
  const common = (into: { round?: number; solved: boolean; help: number }, v: unknown, rounds: number): Record<string, unknown> => {
    if (!isObj(v)) return {};
    if (into.round !== undefined) into.round = int(v.round, rounds - 1);
    into.solved = v.solved === true;
    into.help = int(v.help, 3);
    return v;
  };
  const ve = common(k.versteck, raw.versteck, REIHEN.length);
  const reihe = REIHEN[k.versteck.round];
  k.versteck.plaetze = gueltig(reihe, ve.plaetze) ? ve.plaetze.slice() : leer(reihe);
  const st = common(k.stichprobe, raw.stichprobe, PRUEFUNGEN.length);
  if (gueltigeWahl(PRUEFUNGEN[k.stichprobe.round], st.wahl)) k.stichprobe.wahl = st.wahl.slice();
  const zo = common(k.zollstock, raw.zollstock, STOECKE.length);
  const stock = STOECKE[k.zollstock.round];
  k.zollstock.falten = gueltigeFalten(stock, zo.falten) ? zo.falten.slice() : stockAnfang(stock);
  const sp = common(k.standpunkt, raw.standpunkt, SEKTOR_RUNDEN);
  const raum = RAEUME[k.standpunkt.round];
  k.standpunkt.schnuere = schnuere(raum, sp.schnuere);
  k.standpunkt.ort = ort(raum, sp.ort);
  const kr = common(k.kreuz, raw.kreuz, 1);
  k.kreuz.schnuere = schnuere(BUEHNE, kr.schnuere);
  k.kreuz.ort = ort(BUEHNE, kr.ort);
  const zw = common(k.zwei, raw.zwei, WAENDE.length);
  const wand = WAENDE[k.zwei.round];
  k.zwei.hang = gueltigerHang(wand, zw.hang) ? zw.hang.slice() : hangAnfang(wand);
  const br = common(k.bremsweg, raw.bremsweg, BOEDEN.length);
  const boden = BOEDEN[k.bremsweg.round];
  const stand = gueltigerStand(boden, br.stand);
  k.bremsweg.stand = stand ? (br.stand as number[]).slice() : bodenAnfang(boden);
  k.bremsweg.zuege = stand && Number.isInteger(br.zuege) && (br.zuege as number) >= 0 ? (br.zuege as number) : 0;
  // This place in the story has been two other boards before. Whoever had finished one of them has finished this one.
  for (const alt of [raw.schatten, raw.raster]) if (isObj(alt) && alt.solved === true) k.bremsweg.solved = true;
  const le = common(k.leine, raw.leine, LEINEN.length);
  const leine = LEINEN[k.leine.round];
  k.leine.klammern = gueltigeKlammern(leine, le.klammern) ? le.klammern.slice() : leereLeine(leine);
  common(k.girlande, raw.girlande, WIMPEL.length);
  if (Array.isArray(raw.rueckseiten)) k.rueckseiten = RUECKSEITEN.filter((id) => (raw.rueckseiten as unknown[]).includes(id));
  if (FUER_WEN.includes(raw.fuerWen as FuerWen)) k.fuerWen = raw.fuerWen as FuerWen;
  return normalizeK4(k);
}

/** Everything that has to be finished before something else can even be started. */
export function normalizeK4(k: K4Data): K4Data {
  if (k.leine.solved) k.kreuz.solved = true;
  if (k.kreuz.solved) k.bremsweg.solved = true;
  if (k.bremsweg.solved) {
    k.standpunkt.solved = true;
    k.zwei.solved = true;
  }
  if (k.standpunkt.solved || k.zwei.solved) {
    k.stichprobe.solved = true;
    k.zollstock.solved = true;
  }
  if (k.stichprobe.solved || k.zollstock.solved) k.versteck.solved = true;
  return k;
}
