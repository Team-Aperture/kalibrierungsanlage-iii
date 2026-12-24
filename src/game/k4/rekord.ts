/**
 * The card at the end of Kapitel 4: the application, stamped at last. As everything in this
 * chapter it has a back. „b. w.“ in the corner turns it round.
 */

import { ANTRAG_TITEL, FUER_WEN_TEXT } from '../../content/k4/antrag';
import { NAME } from '../../content/k4/name';
import { RUECKSEITEN } from '../../state/k4';
import type { GameState } from '../../state/gameState';
import { h } from '../../ui/dom';
import type { ScriptCtx } from '../script';

export async function abschluss(c: ScriptCtx): Promise<void> {
  await c.app.chapterComplete({ record: karte(c.state, () => c.sfx('wenden', { volume: 0.6 })), stay: true });
}

export function karte(s: GameState, klang: () => void): HTMLElement {
  const alle = s.k4.rueckseiten.length === RUECKSEITEN.length;
  const vorn = h(
    'div',
    { class: 'seite' },
    h('div', { class: 'k1-record-label', text: ANTRAG_TITEL }),
    h('div', { class: 'k1-record-plate', text: 'UNBEANSTANDET.' }),
    h('div', { class: 'k1-record-line', text: `Geöffnet ab morgen. ${s.k4.fuerWen ? FUER_WEN_TEXT[s.k4.fuerWen] : ''}`.trim() }),
    h('div', { class: 'k1-record-build', text: 'Fortsetzung folgt in Kapitel 5.' }),
  );
  const hinten = h(
    'div',
    { class: 'seite hinten' },
    h('div', { class: 'k1-record-label', text: 'FORTSETZUNG FOLGT' }),
    h('div', { class: 'k1-record-plate', text: 'KAPITEL 5' }),
    h('div', { class: 'k1-record-line', text: '„Morgen macht die Anlage auf. Es wird das letzte Kapitel. Das möchte ich auf keinen Fall verpassen.“' }),
    h('div', { class: 'k1-record-build', text: `${NAME}, schaut es sich von hinten an` }),
    alle ? h('div', { class: 'k1-record-build', text: 'Neun Rückseiten geprüft. Das hier war die zehnte. Es soll noch eine elfte geben, aber die sieht man nur im Quelltext.' }) : null,
  );
  const ecke = h('button', { class: 'ecke', type: 'button', id: 'btn-wenden', 'aria-label': 'Karte umdrehen' }, h('span', { text: 'b. w.' }));
  const el = h('div', { class: 'k1-record k4-karte' }, vorn, hinten, ecke);
  const zeigen = (rueck: boolean): void => {
    el.classList.toggle('gewendet', rueck);
    vorn.setAttribute('aria-hidden', String(rueck));
    hinten.setAttribute('aria-hidden', String(!rueck));
  };
  zeigen(false);
  ecke.addEventListener('click', (e) => {
    e.stopPropagation();
    klang();
    zeigen(!el.classList.contains('gewendet'));
  });
  return el;
}
