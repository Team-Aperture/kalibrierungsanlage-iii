import type { ItemId } from '../state/types';

export interface ItemInfo {
  name: string;
  description: string;
}

export const ITEMS: Record<ItemId, ItemInfo> = {
  ausweis: {
    name: 'Testausweis',
    description:
      'Eine Plastikkarte, an einer Ecke verbogen. TESTPERSON, gültig bis auf Weiteres. Auf dem Foto musst du gerade niesen. Es war das beste von dreien.',
  },
  sicherung: {
    name: 'Sicherung F3',
    description:
      'Ein Keramikzylinder mit Messingkappen, etwa so lang wie ein Finger. Auf dem Körper ist „F3“ eingeprägt. Er ist kühl und überraschend schwer.',
  },
  tasse: {
    name: 'Tasse „SIE“',
    description:
      'Eine Emailletasse mit grünem Rand. Vorn steht SIE darauf, und damit bist du gemeint. Bis eben steckten Bleistifte darin. Irgendwo im Haus muss es eine Kaffeemaschine geben.',
  },
  spindschluessel: {
    name: 'Schlüssel zu Spind 3',
    description:
      'Ein kleiner Schlüssel mit einem Papieranhänger. Auf der einen Seite steht SPIND 3, auf der anderen SIE. Er glänzt, als hätte ihn noch nie jemand benutzt.',
  },
  kurbel: {
    name: 'Kurbel mit grüner Scheibe',
    description:
      'Eine Handkurbel aus Stahl mit rotem Griff. Daran steckt eine grüne Nockenscheibe, noch in Papier gewickelt. Sie gehört in den Kasten neben dem Gitter. Eingebaut hat sie noch nie jemand.',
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
  spiegel: {
    name: 'Spiegel am Stab',
    description:
      'Ein runder Spiegel an einem ausziehbaren Stab, so einer wie beim Zahnarzt, nur viel größer. Damit siehst du, was hinter den Dingen ist. Er hat ihn dir geliehen und gesagt, er habe noch einen. Für den Ersatzspiegel hat er übrigens auch einen.',
  },
  foto: {
    name: 'Das alte Foto',
    description:
      'Vorne Kammer 04, wie du sie kennst, mit einem ganz kleinen „b. w.“ in der Ecke. Hinten Kammer 04, wie sie niemand kennt. Auf dem Rand steht mit Bleistift MORGEN. Die Ecken sind rund vom vielen Herumtragen. Wer es gemacht hat, weiß niemand.',
  },
  plan: {
    name: 'Lageplan',
    description:
      'Ein Lageplan von Z0TTL-77, mit dickem Stift auf die Rückseite eines Schildes gemalt, das nichts geworden ist. Alle Räume sind drauf, und daneben steht, was auf dem alten Foto noch fehlt. Ganz unten steht: „Bei Fragen einfach rufen. Ich höre das.“',
  },
};
