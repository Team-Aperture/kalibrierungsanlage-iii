import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeEl, installFakeDom } from './fakedom';

// Every search the board asks for is written down: from where (how many steps in) and with which budget.
const searches: Array<{ steps: number; limit: number }> = [];
vi.mock('../../src/game/puzzles/k3/zuzweit', async (original) => {
  const Z = await original<typeof import('../../src/game/puzzles/k3/zuzweit')>();
  return {
    ...Z,
    search: (s: Parameters<typeof Z.search>[0], from: Parameters<typeof Z.search>[1], limit?: number) => {
      searches.push({ steps: from?.steps ?? 0, limit: limit ?? 0 });
      return Z.search(s, from, limit);
    },
  };
});

installFakeDom();
const { zuzweitPanel } = await import('../../src/ui/k3/zuzweit');
const Z = await import('../../src/game/puzzles/k3/zuzweit');

/** Bild 4 with all three help stages open, as a saved board comes back. */
function board(gos: string, round = 3) {
  const saved: string[] = [];
  const panel = zuzweitPanel({ round, until: round + 1, gos: [...gos] as never, help: 3, reducedMotion: true, sfx: () => undefined, onHelp: () => undefined, onClose: () => undefined, onChange: (_r, g) => void saved.push(g.join('')), onSolved: () => undefined });
  const el = panel.el as unknown as FakeEl;
  const find = (pred: (e: FakeEl) => boolean): FakeEl => el.all().find(pred)!;
  return {
    panel,
    saved,
    go: (g: string): void => find((e) => e.dataset.hit === `go.${g}`).fire('click'),
    act: (id: string): void => find((e) => e.id === `k1-act-${id}`).fire('click'),
    help3: (): string => find((e) => e.classList.contains('hint-box')).children[2].textContent.replace('HILFE 3', ''),
    readout: (): string => find((e) => e.classList.contains('readout')).textContent,
  };
}

/** The reviewer's walk through Bild 4: sixteen steps of the shortest way, one wait too many, and on from there. */
const GOOD = 'ruurrdrdddllllluw';
const ON = 'drlrlr';

describe('Rätsel 7: Zu zweit, the third help on the board', () => {
  beforeEach(() => void (searches.length = 0));

  it('works out its line once for a position, however often the board is drawn', () => {
    const b = board(GOOD);
    const line = b.help3();
    expect(line).toMatch(/^Die nächsten Schritte: /);
    const n = searches.length;
    expect(n).toBe(1);
    // A tap against a wall, a redraw, the panel asking again: the two have not moved.
    for (let i = 0; i < 20; i++) b.panel.update();
    b.panel.redraw();
    expect(searches.length).toBe(n);
    expect(b.help3()).toBe(line);
  });

  it('follows the way it has found without searching again', () => {
    const b = board('');
    const line = b.help3();
    const first = { rechts: 'r', links: 'l', hoch: 'u', runter: 'd', warten: 'w' }[line.replace('Die nächsten Schritte: ', '').split(/[,.]/)[0].trim()]!;
    expect(searches).toEqual([{ steps: 0, limit: 20_000 }]);
    b.go(first);
    expect(b.saved).toEqual([first]);
    expect(b.help3()).toMatch(/^Die nächsten Schritte: /);
    expect(searches.length).toBe(1);
  });

  it('never searches from the same place twice, whether the player walks on, steps back or comes again', () => {
    const b = board(GOOD);
    for (const g of ON) b.go(g);
    // Past the point where the search finds no way any more: the line names the last place it found one from.
    expect(b.help3()).toMatch(/^Von hier aus findet sich kein kurzer Weg mehr zur Tür\. Nimm \d+ Schritte zurück: Von dort aus gibt es wieder einen\.$/);
    const key = (x: { steps: number; limit: number }): string => `${x.steps}/${x.limit}`;
    expect(new Set(searches.map(key)).size).toBe(searches.length);
    // One search from where the two stand after a step (none while they follow the way found after the wait), and
    // the short ones only for places not looked at yet.
    expect(searches.filter((x) => x.limit === 20_000).map((x) => x.steps)).toEqual([17, 20, 21, 22, 23]);
    const before = searches.length;
    const line = b.help3();
    // Back and forth over the same ground.
    b.act('undo');
    b.act('undo');
    b.go('l');
    b.go('r');
    expect(b.help3()).toBe(line);
    expect(searches.length).toBe(before);
    expect(new Set(searches.map(key)).size).toBe(searches.length);
  });

  it('says what the searches say: the line is the one worked out from scratch', () => {
    const s = Z.STAGES[3];
    const b = board(GOOD + ON);
    // The same bisection the board does, with nothing remembered.
    const gos = [...(GOOD + ON)] as Array<(typeof Z.GOS)[number]>;
    expect(Z.search(s, Z.replay(s, gos)!, 20_000).way).toBeNull();
    let lo = 0;
    let hi = gos.length - 1;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (Z.search(s, Z.replay(s, gos.slice(0, mid))!, 5_000).way) lo = mid;
      else hi = mid - 1;
    }
    expect(b.help3()).toBe(`Von hier aus findet sich kein kurzer Weg mehr zur Tür. Nimm ${gos.length - lo} Schritte zurück: Von dort aus gibt es wieder einen.`);
  });

  it('keeps „Zurück, bis es wieder geht“ right when the steps before it were looked at already', () => {
    // Bild 1: N3-CR0W walks into the door alone, and from then on every further step is one too many.
    const lostWay = 'ulluwdwwww';
    const b = board(lostWay, 0);
    const s = Z.STAGES[0];
    const back = (gos: string): number => {
      for (let k = gos.length; k >= 0; k--) if (!Z.lost(s, Z.replay(s, [...gos.slice(0, k)] as never)!)) return gos.length - k;
      return gos.length;
    };
    expect(Z.lost(s, Z.replay(s, [...lostWay] as never)!)).toBe(true);
    const n = back(lostWay);
    expect(b.readout()).toContain(n === 1 ? 'den letzten Schritt' : `die letzten ${n} Schritte`);
    b.go('w');
    expect(b.readout()).toContain(`die letzten ${n + 1} Schritte`);
    b.act('undo');
    expect(b.readout()).toContain(n === 1 ? 'den letzten Schritt' : `die letzten ${n} Schritte`);
    b.act('retten');
    expect(b.saved.at(-1)).toBe(lostWay.slice(0, lostWay.length - n));
    expect(b.readout()).not.toContain('So schafft ihr es nicht mehr');
  });
});
