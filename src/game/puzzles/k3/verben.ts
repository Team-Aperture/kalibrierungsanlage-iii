/**
 * KAPITEL 3 · RÄTSEL 4 „Jedes Verb nur einmal“ (pure logic). A point-and-click adventure
 * with nine verbs. Since the blackout every verb works exactly once: when something really
 * happens, it is used up. Combinations in which nothing happens cost nothing, they only get
 * an answer. Most things can be done in more than one way, but there are only enough verbs
 * for one of them.
 */

export type Verb = 'gib' | 'nimm' | 'benutze' | 'oeffne' | 'schliesse' | 'druecke' | 'ziehe' | 'schau' | 'rede';
export const VERBS: Verb[] = ['gib', 'nimm', 'benutze', 'oeffne', 'schliesse', 'druecke', 'ziehe', 'schau', 'rede'];

export type Facts = ReadonlySet<string>;

export interface Deed {
  verb: Verb;
  /** The thing in the picture it is done to. */
  to: string;
  /** Something carried that goes with it (`gib`, `benutze`). */
  with?: string;
  /** Facts that have to hold ("!x": must not hold). */
  need?: string[];
  /** Facts that change ("!x" takes one away). */
  then: string[];
}

export interface Scene {
  id: string;
  verbs: Verb[];
  /** Things in the picture; `when` = facts needed to see them. */
  things: Array<{ id: string; when?: string[] }>;
  /** Things that can be carried: carried while the fact `hat.<id>` holds. */
  bag: string[];
  start: string[];
  goal: string;
  deeds: Deed[];
}

/** One click that counted: verb, thing, and what was carried to it. */
export type Move = [verb: Verb, to: string, with_?: string];

export interface Play {
  facts: Set<string>;
  used: Set<Verb>;
}

export const holds = (f: Facts, need: readonly string[] = []): boolean => need.every((n) => (n[0] === '!' ? !f.has(n.slice(1)) : f.has(n)));

export const startOf = (s: Scene): Play => ({ facts: new Set(s.start), used: new Set() });
export const isDone = (s: Scene, p: Play): boolean => p.facts.has(s.goal);
export const bag = (s: Scene, p: Play): string[] => s.bag.filter((i) => p.facts.has(`hat.${i}`));
/** Everything a verb can be used on: what is in the picture and what is carried. */
export const visible = (s: Scene, p: Play): string[] => [...s.things.filter((t) => holds(p.facts, t.when)).map((t) => t.id), ...bag(s, p)];

/** The deed this click would do, whether or not the verb is still there. */
export function deedFor(s: Scene, p: Play, [verb, to, w]: Move): Deed | undefined {
  if (w && !p.facts.has(`hat.${w}`)) return undefined;
  return s.deeds.find((d) => d.verb === verb && d.to === to && (d.with ?? undefined) === (w ?? undefined) && holds(p.facts, d.need));
}

export function apply(p: Play, d: Deed): Play {
  const facts = new Set(p.facts);
  for (const t of d.then) if (t[0] === '!') facts.delete(t.slice(1));
  else facts.add(t);
  return { facts, used: new Set([...p.used, d.verb]) };
}

export function doIt(s: Scene, p: Play, m: Move): Play | null {
  if (p.used.has(m[0]) || !visible(s, p).includes(m[1])) return null;
  const d = deedFor(s, p, m);
  return d ? apply(p, d) : null;
}

export function replay(s: Scene, moves: readonly Move[]): Play | null {
  let p: Play | null = startOf(s);
  for (const m of moves) {
    p = doIt(s, p, m);
    if (!p) return null;
  }
  return p;
}

export function validMoves(s: Scene, v: unknown): v is Move[] {
  return Array.isArray(v) && v.length <= 9 && v.every((m) => Array.isArray(m) && (m.length === 2 || m.length === 3) && VERBS.includes(m[0] as Verb) && m.slice(1).every((x) => typeof x === 'string')) && replay(s, v as Move[]) !== null;
}

/** Everything that would really do something now. */
export function options(s: Scene, p: Play): Move[] {
  const seen = visible(s, p);
  return s.deeds
    .filter((d) => !p.used.has(d.verb) && seen.includes(d.to) && holds(p.facts, d.need) && (!d.with || p.facts.has(`hat.${d.with}`)))
    .map((d) => (d.with ? [d.verb, d.to, d.with] : [d.verb, d.to]) as Move);
}

/** A way to the end from here, or null when a verb has been spent on the wrong thing. */
export function solve(s: Scene, from: Play = startOf(s)): Move[] | null {
  const dead = new Set<string>();
  const go = (p: Play): Move[] | null => {
    if (isDone(s, p)) return [];
    const key = `${[...p.facts].sort().join()}|${[...p.used].sort().join()}`;
    if (dead.has(key)) return null;
    for (const m of options(s, p)) {
      const rest = go(doIt(s, p, m)!);
      if (rest) return [m, ...rest];
    }
    dead.add(key);
    return null;
  };
  return go(from);
}

// ---------------------------------------------------------------- the three scenes

export const SCENES: Scene[] = [
  /*
   * Practice: a door, a mat, a key. Both the mat and the drawer want to be pulled, but
   * `ziehe` works only once.
   */
  {
    id: 'flur',
    verbs: ['nimm', 'ziehe', 'benutze'],
    things: [{ id: 'tuer' }, { id: 'matte' }, { id: 'schublade' }, { id: 'schluessel', when: ['matte.weg', '!hat.schluessel', '!tuer.offen'] }],
    bag: ['schluessel', 'loeffel'],
    start: [],
    goal: 'tuer.offen',
    deeds: [
      { verb: 'ziehe', to: 'matte', need: ['!matte.weg'], then: ['matte.weg'] },
      { verb: 'nimm', to: 'matte', need: ['!matte.weg'], then: ['matte.weg'] },
      { verb: 'ziehe', to: 'schublade', need: ['!lade.offen'], then: ['lade.offen', 'hat.loeffel'] },
      { verb: 'nimm', to: 'schluessel', then: ['hat.schluessel'] },
      { verb: 'benutze', to: 'tuer', with: 'schluessel', then: ['tuer.offen'] },
      { verb: 'benutze', to: 'matte', with: 'loeffel', need: ['!matte.weg'], then: ['matte.weg'] },
    ],
  },
  /*
   * The quay at night: the ferryman is to cast off. He is asleep, and he only goes with a
   * lantern that burns; a gull sits on it. Six verbs, six steps: only `druecke` lights the
   * lantern, so he has to be woken with `ziehe`; only `gib` hands it over, so the gull has to
   * be lured away with `oeffne`.
   */
  {
    id: 'hafen',
    verbs: ['nimm', 'oeffne', 'druecke', 'ziehe', 'gib', 'rede'],
    things: [
      { id: 'faehrmann' },
      { id: 'glocke' },
      { id: 'kiste' },
      { id: 'laterne', when: ['!hat.laterne', '!laterne.dort'] },
      { id: 'moewe' },
      { id: 'tau' },
    ],
    bag: ['brot', 'laterne'],
    start: ['hat.brot'],
    goal: 'faehre.los',
    deeds: [
      { verb: 'oeffne', to: 'kiste', need: ['!kiste.offen'], then: ['kiste.offen', 'moewe.weg'] },
      { verb: 'gib', to: 'moewe', with: 'brot', need: ['!moewe.weg'], then: ['!hat.brot', 'moewe.weg'] },
      { verb: 'rede', to: 'moewe', need: ['!moewe.weg'], then: ['moewe.weg'] },
      { verb: 'nimm', to: 'laterne', need: ['moewe.weg'], then: ['hat.laterne'] },
      { verb: 'druecke', to: 'laterne', need: ['moewe.weg', '!an'], then: ['an'] },
      { verb: 'ziehe', to: 'glocke', need: ['!wach'], then: ['wach'] },
      { verb: 'druecke', to: 'faehrmann', need: ['!wach'], then: ['wach'] },
      { verb: 'gib', to: 'faehrmann', with: 'laterne', need: ['wach', 'an'], then: ['!hat.laterne', 'laterne.dort'] },
      { verb: 'gib', to: 'faehrmann', with: 'brot', need: ['wach'], then: ['!hat.brot', 'satt'] },
      { verb: 'ziehe', to: 'tau', need: ['!tau.stramm'], then: ['tau.stramm'] },
      { verb: 'rede', to: 'faehrmann', need: ['wach', 'laterne.dort'], then: ['faehre.los'] },
    ],
  },
  /*
   * The tavern „Zur Flaute“ and its cellar. Nine verbs, nine steps, and one domino after the
   * other: only `benutze` turns the key, so the cupboard needs `oeffne`, so the trapdoor
   * needs `ziehe`, so the barrel needs `druecke`, so the window needs `schliesse`, so the
   * parrot gets the rusk (`gib`), and the landlord has to be talked away (`rede`).
   */
  {
    id: 'flaute',
    verbs: VERBS,
    things: [
      { id: 'wirt', when: ['!wirt.weg'] },
      { id: 'papagei' },
      { id: 'bild' },
      { id: 'fenster' },
      { id: 'schrank' },
      { id: 'haken', when: ['!hat.schluessel', '!schloss.auf'] },
      { id: 'fass' },
      { id: 'falltuer', when: ['fass.weg'] },
    ],
    bag: ['zwieback', 'loeffel', 'schluessel'],
    start: ['hat.zwieback', 'hat.loeffel'],
    goal: 'unten',
    deeds: [
      { verb: 'schau', to: 'bild', need: ['!gesehen'], then: ['gesehen'] },
      { verb: 'schau', to: 'papagei', need: ['!still'], then: ['still'] },
      { verb: 'gib', to: 'papagei', with: 'zwieback', need: ['!still'], then: ['!hat.zwieback', 'still'] },
      { verb: 'schliesse', to: 'papagei', need: ['!still'], then: ['still'] },
      { verb: 'oeffne', to: 'papagei', need: ['!still'], then: ['still'] },
      { verb: 'schau', to: 'wirt', then: ['wirt.weg'] },
      { verb: 'rede', to: 'wirt', then: ['wirt.weg'] },
      { verb: 'gib', to: 'wirt', with: 'zwieback', then: ['!hat.zwieback', 'wirt.weg'] },
      { verb: 'schliesse', to: 'fenster', need: ['!fenster.zu'], then: ['fenster.zu'] },
      { verb: 'druecke', to: 'fenster', need: ['!fenster.zu'], then: ['fenster.zu'] },
      { verb: 'oeffne', to: 'schrank', need: ['fenster.zu', '!licht'], then: ['licht'] },
      { verb: 'benutze', to: 'schrank', with: 'loeffel', need: ['fenster.zu', '!licht'], then: ['licht'] },
      { verb: 'druecke', to: 'fass', need: ['gesehen', '!fass.weg'], then: ['fass.weg'] },
      { verb: 'ziehe', to: 'fass', need: ['gesehen', '!fass.weg'], then: ['fass.weg'] },
      { verb: 'benutze', to: 'fass', with: 'loeffel', need: ['gesehen', '!fass.weg'], then: ['fass.weg'] },
      { verb: 'nimm', to: 'haken', need: ['wirt.weg', 'still'], then: ['hat.schluessel'] },
      { verb: 'benutze', to: 'falltuer', with: 'schluessel', then: ['!hat.schluessel', 'schloss.auf'] },
      { verb: 'ziehe', to: 'falltuer', need: ['schloss.auf', 'licht'], then: ['unten'] },
      { verb: 'oeffne', to: 'falltuer', need: ['schloss.auf', 'licht'], then: ['unten'] },
    ],
  },
];
