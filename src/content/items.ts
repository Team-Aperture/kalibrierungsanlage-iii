import type { ItemId } from '../state/types';

export interface ItemInfo {
  name: string;
  description: string;
}

export const ITEMS: Record<ItemId, ItemInfo> = {
  sicherung: {
    name: 'Sicherung F3',
    description:
      'Ein Keramikzylinder mit Messingkappen, etwa so lang wie ein Finger. Auf dem Körper ist „F3“ eingeprägt. Er ist kühl und überraschend schwer.',
  },
  tasse: {
    name: 'Tasse „SPÄT“',
    description:
      'Eine Emailletasse mit grünem Rand. Früh und Nacht haben ihre jeden Tag benutzt. In dieser hier standen elf Jahre lang Bleistifte. Die Kaffeemaschine wartet vermutlich schon.',
  },
  spindschluessel: {
    name: 'Schlüssel zu Spind 3',
    description:
      'Ein kleiner Schlüssel mit einem Papieranhänger: „Für die Spätschicht. (Falls du doch kommst.)“ Die Schrift ist zur Hälfte ordentlich und zur Hälfte Nacht.',
  },
  kurbel: {
    name: 'Kurbel mit grüner Scheibe',
    description:
      'Eine Handkurbel aus Stahl mit rotem Griff. Der Vierkant ist blank gescheuert. Daran steckt eine grüne Nockenscheibe, noch in Papier gewickelt. Die hat noch nie jemand eingebaut.',
  },
  kappe: {
    name: 'Markerkappe',
    description:
      'Die Kappe eines dicken Markers. Z0TTL-77 hat sie dir feierlich überreicht, als wäre es der ganze Marker. Innen ein Rest Farbe. Sie klickt einen Sekundenbruchteil zu spät.',
  },
  siegel: {
    name: 'Prüfsiegel',
    description:
      'Eine Blechplakette mit einem Haken: GEPRÜFT IM GLEICHSCHRITT. H1 hat die Kante zweimal kontrolliert. HATZZ wollte sie sich sofort anstecken. Schlüssel haben aber keine Jacken.',
  },
  linsen: {
    name: 'Vier Linsen',
    description:
      'Vier kleine Linsen in einem weinroten Tuch. Sie gehören in die Gucklöcher der runden Tür im Lichthof. Auf einer ist ein Fingerabdruck. Er gehört niemandem, der Finger hat.',
  },
  rohling: {
    name: 'Rohling',
    description:
      'Ein Schlüssel, in den noch niemand Zähne gefeilt hat. Er passt nirgends. B-RADF1SH sagt: Das ist kein Fehler. Der hat noch alles vor sich.',
  },
  marken: {
    name: 'Spielmarken',
    description:
      'Schwere Messingmarken mit einer Krähe auf der einen und den Worten NOCH EINE RUNDE auf der anderen Seite. N3-CR0W gibt dir für jedes gerettete Spiel eine. „Man kann sie nicht kaufen“, sagt er. „Man kann damit auch nichts kaufen. Es ist ein sehr stabiles System.“',
  },
};
