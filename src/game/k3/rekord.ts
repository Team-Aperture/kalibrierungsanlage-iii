/** The ending screen of Kapitel 3: a high score table on which, for once, two names share a line. */

import { EIER } from '../../state/k3';
import type { Gabe } from '../../state/k3';
import type { GameState } from '../../state/gameState';
import { h } from '../../ui/dom';
import type { ScriptCtx } from '../script';

export const GABE_NAME: Record<Gabe, string> = { tipp: 'ein guter Tipp', zeichnung: 'eine Zeichnung', zwieback: 'ein Zwieback' };

export async function abschluss(c: ScriptCtx): Promise<void> {
  await c.app.chapterComplete({ record: record(c.state), stay: true });
}

function record(s: GameState): HTMLElement {
  const eggs = s.k3.eier.length;
  return h(
    'div',
    { class: 'k1-record' },
    h('div', { class: 'k1-record-label', text: 'NEUER REKORD · ZU ZWEIT' }),
    h('div', { class: 'k1-record-plate', text: '1.  DU + N3C' }),
    h('div', { class: 'k1-record-line', text: s.k3.gabe ? `Im Zwischenspeicher: ${GABE_NAME[s.k3.gabe]}.` : 'Im Zwischenspeicher ist noch Platz.' }),
    h('div', { class: 'k1-record-build', text: eggs === EIER.length ? 'Platz 6: HZZ. Und alle sieben Eier gefunden!' : 'Platz 6: HZZ. „Ich war kurz vor!“' }),
  );
}
