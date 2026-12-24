import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { antrag, LOB } from '../../src/content/k4/antrag';
import { BRIEF } from '../../src/content/brief';
import { nurBuchstaben, oeffnen, versiegeln, type Bogen } from '../../src/ui/brief';

/*
 * The letter at the back of the page. What is in it and which words open it is written nowhere,
 * and so not here either: these tests only make sure that nothing it depends on gets lost.
 */
describe('the letter at the back of the page', () => {
  const bogen: Bogen[] = [['PROBE', ['Eine Zeile mit „Ä“.', '~klein']]];

  it('opens with both words in any order, whatever the spelling', async () => {
    const siegel = await versiegeln(bogen, ['Über Umwege', 'Straße']);
    expect(await oeffnen(['UEBERUMWEGE', 'strasse'], siegel)).toEqual(bogen);
    expect(await oeffnen(['Straße!', 'über umwege'], siegel)).toEqual(bogen);
    expect(await oeffnen(['über umwege straße'], siegel)).toEqual(bogen);
    expect(await oeffnen(['Umwege', 'Straße'], siegel)).toBeNull();
    expect(nurBuchstaben('„Ä, ö und ü!“ 42')).toBe('AEOEUNDUE');
  });

  it('is there, is sealed, and says no more than that to the wrong words', async () => {
    const lang = (s: string): number => Buffer.from(s, 'base64').length;
    expect([lang(BRIEF.salz), lang(BRIEF.iv)]).toEqual([16, 12]);
    expect(lang(BRIEF.inhalt)).toBeGreaterThan(300);
    for (const w of [['bitte', 'wenden'], ['hinten', 'vorn'], ['Fast', '']]) expect(await oeffnen(w)).toBeNull();
  });

  it('still has its note in the source of the page, word for word and line for line', () => {
    const seite = readFileSync('index.html', 'utf8');
    const zettel = seite.slice(seite.indexOf('b. w.'), seite.indexOf('SDBH-R, Externer')).split('\n').map((z) => z.trim()).filter((z) => z.length > 5);
    // Whoever changes a line here has to seal the letter anew.
    expect(createHash('sha256').update(zettel.join('\n')).digest('hex')).toBe('194b1cce77019cc228b8d2574b939e174abe721c36f36c7c9c7bd3cb82346547');
  });

  it('and what the note asks for can be read at the counter, once the form is approved', () => {
    expect(LOB).toEqual(['VORBIL', 'TADELL', 'UNBEAN', 'BEMERK', 'GROSSA', 'SORGFÄ']);
    const zeilen = antrag('naechste');
    const datum = zeilen.findIndex((z) => z.includes('GÜLTIG AB'));
    expect(zeilen.slice(datum + 1).join(' ').match(/[A-ZÄÖÜ]{6}/g)).toEqual(LOB);
    expect(antrag(null).join(' ')).not.toContain(LOB[0]);
  });
});
