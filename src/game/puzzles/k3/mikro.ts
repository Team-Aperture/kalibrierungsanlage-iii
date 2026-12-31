/**
 * KAPITEL 3 · RÄTSEL 5 „Mikrochaos“ (pure logic). One tiny game after the other, one order
 * each, and house rules that pile up: within a round none ever goes away again. (Every round
 * starts with a list of its own. The last one starts without ANDERSHERUM and gets it back.)
 *
 * How the right answer is found, always in this order:
 *   1. the order says what is wanted (with EBEN: the order of the game before),
 *   2. whatever a rule forbids is crossed out (ROT, SCHLAF),
 *   3. if several are left, the side in the order decides; without a side the smallest.
 * ANDERSHERUM swaps left/right, top/bottom and small/big, wherever they turn up.
 * A wrong pick leads back to the last change of rules.
 */

export type Kind = 'fisch' | 'vogel' | 'knopf' | 'schluessel' | 'zwieback' | 'wuerfel';
export type Tint = 'rot' | 'gruen' | 'blau' | 'gelb';
export type Side = 'links' | 'rechts' | 'oben' | 'unten';
export type RuleId = 'rot' | 'klein' | 'schlaf' | 'anders' | 'eben';

export interface Thing {
  kind: Kind;
  tint: Tint;
  /** 1 small, 2 medium, 3 big. */
  size: 1 | 2 | 3;
  /** Cell in a 5 × 3 grid. */
  x: number;
  y: number;
  asleep?: boolean;
}

export interface Order {
  kind: Kind;
  side?: Side;
}

export interface Micro {
  order: Order;
  things: Thing[];
}

export interface Round {
  id: string;
  /** Rules that hold from the start. */
  rules: RuleId[];
  /** A new rule before game `at`. */
  adds: Array<{ at: number; rule: RuleId }>;
  games: Micro[];
}

const FLIP: Record<Side, Side> = { links: 'rechts', rechts: 'links', oben: 'unten', unten: 'oben' };

export const rulesAt = (r: Round, i: number): RuleId[] => [...r.rules, ...r.adds.filter((a) => a.at <= i).map((a) => a.rule)];
export const newRuleAt = (r: Round, i: number): RuleId | null => r.adds.find((a) => a.at === i)?.rule ?? null;
/** Where a mistake in game `i` leads back to. */
export const checkpoint = (r: Round, i: number): number => Math.max(0, ...r.adds.filter((a) => a.at <= i).map((a) => a.at));

export interface Verdict {
  order: Order;
  /** Why each thing is out ('art' = not what the order asks for), or null if it is still in. */
  out: Array<'art' | 'rot' | 'schlaf' | null>;
  /** What decides between those that are left. */
  by: Side | 'klein' | 'gross';
  answer: number;
}

export function judge(r: Round, i: number, rules: RuleId[] = rulesAt(r, i)): Verdict {
  const g = r.games[i];
  const order = rules.includes('eben') && i > 0 ? r.games[i - 1].order : g.order;
  const flip = rules.includes('anders');
  const out = g.things.map((t) => (t.kind !== order.kind ? 'art' : rules.includes('rot') && t.tint === 'rot' ? 'rot' : rules.includes('schlaf') && t.asleep ? 'schlaf' : null));
  const by = order.side ? (flip ? FLIP[order.side] : order.side) : flip ? 'gross' : 'klein';
  const rank = (t: Thing) => ({ links: t.x, rechts: -t.x, oben: t.y, unten: -t.y, klein: t.size, gross: -t.size })[by];
  const left = g.things.map((_, k) => k).filter((k) => !out[k]);
  left.sort((a, b) => rank(g.things[a]) - rank(g.things[b]));
  // Two that are equally good would be a mistake in the level, not in the player.
  const answer = left.length && (left.length === 1 || rank(g.things[left[0]]) !== rank(g.things[left[1]])) ? left[0] : -1;
  return { order, out, by, answer };
}

// ---------------------------------------------------------------- the three rounds

export const ROUNDS: Round[] = [
  {
    id: 'warm',
    rules: [],
    adds: [{ at: 1, rule: 'klein' }, { at: 2, rule: 'rot' }],
    games: [
      {
        order: { kind: 'fisch', side: 'links' },
        things: [
          { kind: 'fisch', tint: 'blau', size: 2, x: 2, y: 0 },
          { kind: 'vogel', tint: 'blau', size: 1, x: 3, y: 0 },
          { kind: 'fisch', tint: 'rot', size: 3, x: 2, y: 1 },
          { kind: 'zwieback', tint: 'gruen', size: 1, x: 3, y: 1 },
          { kind: 'fisch', tint: 'gelb', size: 3, x: 1, y: 2 },
        ],
      },
      {
        order: { kind: 'zwieback' },
        things: [
          { kind: 'schluessel', tint: 'rot', size: 3, x: 1, y: 0 },
          { kind: 'zwieback', tint: 'blau', size: 3, x: 3, y: 0 },
          { kind: 'zwieback', tint: 'gruen', size: 2, x: 2, y: 2 },
          { kind: 'knopf', tint: 'blau', size: 2, x: 3, y: 2 },
          { kind: 'zwieback', tint: 'blau', size: 3, x: 4, y: 2 },
        ],
      },
      {
        order: { kind: 'knopf' },
        things: [
          { kind: 'vogel', tint: 'blau', size: 2, x: 0, y: 0 },
          { kind: 'knopf', tint: 'gruen', size: 3, x: 3, y: 0 },
          { kind: 'schluessel', tint: 'rot', size: 3, x: 0, y: 1 },
          { kind: 'knopf', tint: 'blau', size: 2, x: 3, y: 1 },
          { kind: 'knopf', tint: 'rot', size: 2, x: 1, y: 2 },
        ],
      },
      {
        order: { kind: 'vogel', side: 'oben' },
        things: [
          { kind: 'knopf', tint: 'blau', size: 2, x: 1, y: 0 },
          { kind: 'vogel', tint: 'blau', size: 1, x: 2, y: 0 },
          { kind: 'vogel', tint: 'rot', size: 2, x: 3, y: 0 },
          { kind: 'vogel', tint: 'blau', size: 3, x: 1, y: 1 },
          { kind: 'zwieback', tint: 'rot', size: 1, x: 4, y: 2 },
        ],
      },
    ],
  },
  {
    id: 'eins',
    rules: ['klein', 'rot'],
    adds: [{ at: 1, rule: 'schlaf' }, { at: 3, rule: 'anders' }],
    games: [
      {
        order: { kind: 'wuerfel', side: 'rechts' },
        things: [
          { kind: 'wuerfel', tint: 'rot', size: 1, x: 0, y: 0 },
          { kind: 'wuerfel', tint: 'blau', size: 1, x: 1, y: 0 },
          { kind: 'knopf', tint: 'rot', size: 3, x: 2, y: 0 },
          { kind: 'fisch', tint: 'blau', size: 3, x: 4, y: 0 },
          { kind: 'wuerfel', tint: 'blau', size: 3, x: 0, y: 2 },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 1, y: 2 },
          { kind: 'wuerfel', tint: 'rot', size: 3, x: 4, y: 2 },
        ],
      },
      {
        order: { kind: 'fisch' },
        things: [
          { kind: 'vogel', tint: 'rot', size: 3, x: 0, y: 0, asleep: true },
          { kind: 'schluessel', tint: 'gruen', size: 2, x: 3, y: 0 },
          { kind: 'fisch', tint: 'rot', size: 1, x: 1, y: 1 },
          { kind: 'fisch', tint: 'gelb', size: 2, x: 3, y: 1 },
          { kind: 'vogel', tint: 'gelb', size: 2, x: 1, y: 2 },
          { kind: 'fisch', tint: 'gruen', size: 1, x: 3, y: 2, asleep: true },
          { kind: 'fisch', tint: 'blau', size: 1, x: 4, y: 2 },
        ],
      },
      {
        order: { kind: 'vogel', side: 'unten' },
        things: [
          { kind: 'vogel', tint: 'gelb', size: 2, x: 0, y: 0 },
          { kind: 'knopf', tint: 'gruen', size: 2, x: 3, y: 0 },
          { kind: 'wuerfel', tint: 'rot', size: 1, x: 4, y: 1 },
          { kind: 'vogel', tint: 'gruen', size: 1, x: 0, y: 2, asleep: true },
          { kind: 'knopf', tint: 'rot', size: 2, x: 1, y: 2 },
          { kind: 'vogel', tint: 'gruen', size: 3, x: 2, y: 2 },
          { kind: 'vogel', tint: 'rot', size: 3, x: 3, y: 2 },
        ],
      },
      {
        order: { kind: 'knopf', side: 'links' },
        things: [
          { kind: 'schluessel', tint: 'gelb', size: 2, x: 0, y: 0 },
          { kind: 'knopf', tint: 'gelb', size: 3, x: 0, y: 1 },
          { kind: 'vogel', tint: 'blau', size: 2, x: 3, y: 1 },
          { kind: 'knopf', tint: 'rot', size: 2, x: 4, y: 1 },
          { kind: 'knopf', tint: 'rot', size: 2, x: 2, y: 2 },
          { kind: 'knopf', tint: 'blau', size: 1, x: 3, y: 2 },
          { kind: 'schluessel', tint: 'rot', size: 2, x: 4, y: 2 },
        ],
      },
      {
        order: { kind: 'schluessel' },
        things: [
          { kind: 'schluessel', tint: 'gruen', size: 1, x: 0, y: 0 },
          { kind: 'vogel', tint: 'gelb', size: 2, x: 1, y: 0 },
          { kind: 'zwieback', tint: 'gelb', size: 3, x: 3, y: 0 },
          { kind: 'schluessel', tint: 'rot', size: 3, x: 2, y: 1 },
          { kind: 'schluessel', tint: 'blau', size: 1, x: 4, y: 1 },
          { kind: 'zwieback', tint: 'gelb', size: 1, x: 2, y: 2 },
          { kind: 'schluessel', tint: 'blau', size: 2, x: 3, y: 2 },
        ],
      },
      {
        order: { kind: 'zwieback', side: 'oben' },
        things: [
          { kind: 'zwieback', tint: 'blau', size: 1, x: 0, y: 0 },
          { kind: 'fisch', tint: 'blau', size: 1, x: 1, y: 0, asleep: true },
          { kind: 'zwieback', tint: 'blau', size: 1, x: 1, y: 1 },
          { kind: 'zwieback', tint: 'rot', size: 1, x: 3, y: 1 },
          { kind: 'fisch', tint: 'rot', size: 2, x: 4, y: 1, asleep: true },
          { kind: 'zwieback', tint: 'rot', size: 3, x: 2, y: 2 },
          { kind: 'knopf', tint: 'blau', size: 2, x: 4, y: 2 },
        ],
      },
      {
        order: { kind: 'fisch', side: 'rechts' },
        things: [
          { kind: 'knopf', tint: 'rot', size: 3, x: 0, y: 0 },
          { kind: 'vogel', tint: 'gelb', size: 2, x: 4, y: 0 },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 1, y: 1, asleep: true },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 2, y: 1 },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 3, y: 1 },
          { kind: 'knopf', tint: 'gelb', size: 1, x: 0, y: 2 },
          { kind: 'fisch', tint: 'rot', size: 3, x: 2, y: 2 },
        ],
      },
    ],
  },
  {
    id: 'zwei',
    rules: ['klein', 'rot', 'schlaf'],
    adds: [{ at: 1, rule: 'eben' }, { at: 4, rule: 'anders' }],
    games: [
      {
        order: { kind: 'knopf', side: 'rechts' },
        things: [
          { kind: 'knopf', tint: 'gelb', size: 2, x: 1, y: 0 },
          { kind: 'knopf', tint: 'gelb', size: 3, x: 2, y: 0 },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 3, y: 0 },
          { kind: 'knopf', tint: 'rot', size: 3, x: 4, y: 0 },
          { kind: 'wuerfel', tint: 'gelb', size: 2, x: 3, y: 1 },
          { kind: 'fisch', tint: 'gruen', size: 2, x: 1, y: 2 },
          { kind: 'knopf', tint: 'blau', size: 3, x: 4, y: 2 },
        ],
      },
      {
        order: { kind: 'fisch', side: 'oben' },
        things: [
          { kind: 'vogel', tint: 'rot', size: 3, x: 1, y: 0, asleep: true },
          { kind: 'knopf', tint: 'blau', size: 2, x: 2, y: 0 },
          { kind: 'fisch', tint: 'gruen', size: 1, x: 3, y: 0, asleep: true },
          { kind: 'knopf', tint: 'rot', size: 2, x: 4, y: 0 },
          { kind: 'knopf', tint: 'rot', size: 2, x: 2, y: 1 },
          { kind: 'fisch', tint: 'blau', size: 3, x: 3, y: 1 },
          { kind: 'knopf', tint: 'blau', size: 3, x: 0, y: 2 },
        ],
      },
      {
        order: { kind: 'schluessel' },
        things: [
          { kind: 'schluessel', tint: 'gelb', size: 2, x: 1, y: 0 },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 2, y: 0, asleep: true },
          { kind: 'fisch', tint: 'rot', size: 1, x: 4, y: 0 },
          { kind: 'schluessel', tint: 'gelb', size: 2, x: 3, y: 1 },
          { kind: 'fisch', tint: 'blau', size: 3, x: 4, y: 1 },
          { kind: 'knopf', tint: 'blau', size: 3, x: 0, y: 2 },
          { kind: 'fisch', tint: 'blau', size: 1, x: 1, y: 2 },
        ],
      },
      {
        order: { kind: 'vogel', side: 'links' },
        things: [
          { kind: 'schluessel', tint: 'rot', size: 3, x: 0, y: 0 },
          { kind: 'schluessel', tint: 'gelb', size: 2, x: 2, y: 0 },
          { kind: 'fisch', tint: 'rot', size: 3, x: 3, y: 0 },
          { kind: 'schluessel', tint: 'rot', size: 1, x: 2, y: 1 },
          { kind: 'vogel', tint: 'gruen', size: 1, x: 4, y: 1, asleep: true },
          { kind: 'vogel', tint: 'gruen', size: 2, x: 0, y: 2 },
          { kind: 'schluessel', tint: 'blau', size: 3, x: 1, y: 2 },
        ],
      },
      {
        order: { kind: 'zwieback', side: 'unten' },
        things: [
          { kind: 'vogel', tint: 'gruen', size: 2, x: 0, y: 0 },
          { kind: 'vogel', tint: 'rot', size: 3, x: 1, y: 0 },
          { kind: 'zwieback', tint: 'gelb', size: 1, x: 3, y: 0 },
          { kind: 'zwieback', tint: 'blau', size: 3, x: 4, y: 0 },
          { kind: 'schluessel', tint: 'gruen', size: 1, x: 4, y: 1 },
          { kind: 'vogel', tint: 'blau', size: 1, x: 1, y: 2 },
          { kind: 'vogel', tint: 'gruen', size: 3, x: 2, y: 2, asleep: true },
        ],
      },
      {
        order: { kind: 'wuerfel' },
        things: [
          { kind: 'vogel', tint: 'gruen', size: 1, x: 0, y: 0 },
          { kind: 'wuerfel', tint: 'blau', size: 1, x: 1, y: 0 },
          { kind: 'zwieback', tint: 'rot', size: 1, x: 2, y: 0 },
          { kind: 'zwieback', tint: 'blau', size: 2, x: 3, y: 0 },
          { kind: 'wuerfel', tint: 'rot', size: 2, x: 4, y: 0 },
          { kind: 'zwieback', tint: 'gruen', size: 1, x: 2, y: 1 },
          { kind: 'zwieback', tint: 'gruen', size: 2, x: 0, y: 2 },
        ],
      },
      {
        order: { kind: 'fisch', side: 'links' },
        things: [
          { kind: 'wuerfel', tint: 'gelb', size: 1, x: 4, y: 0 },
          { kind: 'vogel', tint: 'blau', size: 1, x: 0, y: 1, asleep: true },
          { kind: 'wuerfel', tint: 'rot', size: 2, x: 1, y: 1 },
          { kind: 'wuerfel', tint: 'gelb', size: 1, x: 3, y: 1 },
          { kind: 'wuerfel', tint: 'gruen', size: 2, x: 4, y: 1 },
          { kind: 'fisch', tint: 'blau', size: 3, x: 1, y: 2, asleep: true },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 3, y: 2 },
        ],
      },
      {
        order: { kind: 'knopf' },
        things: [
          { kind: 'fisch', tint: 'blau', size: 3, x: 0, y: 0 },
          { kind: 'knopf', tint: 'blau', size: 3, x: 1, y: 0 },
          { kind: 'vogel', tint: 'gelb', size: 2, x: 0, y: 1 },
          { kind: 'fisch', tint: 'gelb', size: 1, x: 1, y: 1 },
          { kind: 'fisch', tint: 'rot', size: 1, x: 1, y: 2 },
          { kind: 'knopf', tint: 'gelb', size: 2, x: 2, y: 2 },
          { kind: 'fisch', tint: 'gruen', size: 3, x: 4, y: 2, asleep: true },
        ],
      },
      {
        order: { kind: 'zwieback' },
        things: [
          { kind: 'knopf', tint: 'gruen', size: 1, x: 3, y: 0 },
          { kind: 'knopf', tint: 'rot', size: 2, x: 4, y: 0 },
          { kind: 'vogel', tint: 'blau', size: 2, x: 0, y: 1 },
          { kind: 'zwieback', tint: 'rot', size: 2, x: 1, y: 1 },
          { kind: 'knopf', tint: 'blau', size: 3, x: 4, y: 1 },
          { kind: 'zwieback', tint: 'blau', size: 1, x: 1, y: 2 },
          { kind: 'knopf', tint: 'rot', size: 3, x: 3, y: 2 },
        ],
      },
    ],
  },
];
