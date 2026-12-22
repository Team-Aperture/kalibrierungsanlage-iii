/**
 * RÄTSEL 2 „Erst mal Kaffee“: the emergency net gives a fixed number of units. Every device
 * takes a lot while it starts and little once it runs. All of them have to run in the end, so
 * the order is everything. Nothing can break: a device may be switched off at any time.
 */

export interface Device {
  id: string;
  name: string;
  /** Units while starting up. */
  start: number;
  /** Units once it runs. */
  run: number;
}

export interface Net {
  power: number;
  devices: Device[];
}

export const NETS: Net[] = [
  {
    power: 8,
    devices: [
      { id: 'lampe', name: 'Handlampe', start: 4, run: 4 },
      { id: 'heizung', name: 'Heizlüfter', start: 7, run: 3 },
      { id: 'gong', name: 'Pausengong', start: 6, run: 1 },
    ],
  },
  {
    power: 12,
    devices: [
      { id: 'licht', name: 'Beleuchtung', start: 8, run: 2 },
      { id: 'radio', name: 'Radio', start: 2, run: 1 },
      { id: 'kolben', name: 'Kolbenwerk', start: 11, run: 3 },
      { id: 'schott', name: 'Schott 0-1', start: 5, run: 3 },
      { id: 'kaffee', name: 'Kaffeemaschine', start: 10, run: 1 },
      { id: 'messwerk', name: 'Messwerk M-3', start: 4, run: 1 },
    ],
  },
];

/** What the running devices take together. `on` lists them in the order they were started. */
export const load = (n: Net, on: readonly number[]): number => on.reduce((a, i) => a + n.devices[i].run, 0);

export const fits = (n: Net, on: readonly number[], i: number): boolean => !on.includes(i) && load(n, on) + n.devices[i].start <= n.power;

/** Switches a device on (null if the net cannot take it) or off. */
export function toggle(n: Net, on: readonly number[], i: number): number[] | null {
  if (on.includes(i)) return on.filter((x) => x !== i);
  return fits(n, on, i) ? [...on, i] : null;
}

export const isSolved = (n: Net, on: readonly number[]): boolean => on.length === n.devices.length;

/** Nothing else can be started any more, although something is still off. */
export const isStuck = (n: Net, on: readonly number[]): boolean => !isSolved(n, on) && !n.devices.some((_d, i) => fits(n, on, i));

/** Every order in which all devices can be started, beginning from what already runs. */
export function orders(n: Net, on: readonly number[] = []): number[][] {
  if (isSolved(n, on)) return [on.slice()];
  return n.devices.flatMap((_d, i) => (fits(n, on, i) ? orders(n, [...on, i]) : []));
}

/** Switching something off only ever makes room, so a saved order must be startable as it stands. */
export function validOn(n: Net, raw: unknown): raw is number[] {
  if (!Array.isArray(raw)) return false;
  const on: number[] = [];
  for (const i of raw) {
    if (!Number.isInteger(i) || !n.devices[i as number] || !fits(n, on, i as number)) return false;
    on.push(i as number);
  }
  return true;
}
