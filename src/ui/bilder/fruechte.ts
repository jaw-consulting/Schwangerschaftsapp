/**
 * Bilder der Woche: jede Frucht als kleine schlafende Figur, gezeichnet als SVG.
 * Alle Figuren teilen Licht (oben links), Schatten (unten rechts) und Gesicht, damit sie als Familie wirken.
 * "ID" wird beim Anzeigen durch eine eindeutige Kennung ersetzt (siehe Bild.tsx).
 */

const TINTE = "#3A2A24";

/** Schlafendes Gesicht mit roten Backen. */
function gesicht(x: number, y: number, g = 1, tinte = TINTE, backe = "#FF7F6E"): string {
  return (
    `<g transform="translate(${x} ${y}) scale(${g})">` +
    `<ellipse cx="-27" cy="9" rx="7.5" ry="5" fill="${backe}" opacity="0.55"/><ellipse cx="27" cy="9" rx="7.5" ry="5" fill="${backe}" opacity="0.55"/>` +
    `<g fill="none" stroke="${tinte}" stroke-width="3.6" stroke-linecap="round">` +
    `<path d="M-23 -1 Q-16 6 -9 -1"/><path d="M9 -1 Q16 6 23 -1"/><path d="M-5 9 Q0 14 5 9"/></g></g>`
  );
}

/** Grundform mit weichem Schattenrand und Glanzpunkt. */
function koerper(d: string, farbe: string, schatten: string, glanz: [number, number, number] | null, muster = "", nr = 0): string {
  const licht = glanz ? `<ellipse cx="${glanz[0]}" cy="${glanz[1]}" rx="13" ry="7" fill="#fff" opacity="0.45" transform="rotate(${glanz[2]} ${glanz[0]} ${glanz[1]})"/>` : "";
  return (
    `<defs><clipPath id="ID${nr}"><path d="${d}"/></clipPath></defs>` +
    `<path d="${d}" fill="${schatten}"/>` +
    `<g clip-path="url(#ID${nr})"><path d="${d}" fill="${farbe}" transform="translate(-9 -8)"/>${muster}</g>` +
    licht
  );
}

function kreis(x: number, y: number, rx: number, ry = rx): string {
  return `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
}

function blatt(x: number, y: number, dreh: number, g = 1, farbe = "#4FA35A", ader = "#3A8447"): string {
  return (
    `<g transform="translate(${x} ${y}) rotate(${dreh}) scale(${g})"><path d="M0 0 C8 -20 34 -24 50 -8 C38 10 14 14 0 0Z" fill="${farbe}"/>` +
    `<path d="M4 -1 Q24 -7 40 -7" fill="none" stroke="${ader}" stroke-width="2.4" stroke-linecap="round"/></g>`
  );
}

function stiel(d: string, farbe = "#7A5638", breite = 7): string {
  return `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round"/>`;
}

function streifen(ds: string[], farbe: string, breite: number, deck = 1): string {
  return `<g fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round" opacity="${deck}">${ds.map((d) => `<path d="${d}"/>`).join("")}</g>`;
}

function punkte(ps: [number, number][], r: number, farbe: string, deck = 1): string {
  return `<g fill="${farbe}" opacity="${deck}">${ps.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
}

const ZITRONE = "M24 116 C30 106 34 98 42 88 C60 62 124 56 152 84 C160 92 166 100 176 106 C182 110 182 120 176 124 C168 128 162 134 154 144 C128 172 66 172 44 142 C38 134 32 128 24 124 C20 122 20 118 24 116Z";

function melone(rx: number, ry: number): string {
  const y = 112;
  const baender = [-0.72, -0.36, 0, 0.36, 0.72].map((f) => {
    const x = 100 + f * rx * 1.15;
    const b = 100 + f * rx * 1.75;
    return `M100 ${y - ry} Q${b} ${y - ry * 0.2} ${x} ${y + ry * 0.5} T100 ${y + ry}`;
  });
  return stiel(`M100 ${y - ry + 2} q2 -12 14 -14`, "#5C8A3E", 7) + koerper(kreis(100, y, rx, ry), "#5DB563", "#3E934B", [100 - rx * 0.55, y - ry * 0.55, -35], streifen(baender, "#2F7D40", 9, 0.75)) + gesicht(100, y + 8, 1.1, "#173D22", "#FF8A7A");
}

function kohl(aussen: string, mitte: string, innen: string, ader: string, tinte: string): string {
  return (
    `<path d="M22 118 C10 84 40 52 74 56 C90 34 126 38 134 56 C168 56 190 88 178 120 C174 156 136 176 100 174 C62 176 26 154 22 118Z" fill="${aussen}"/>` +
    koerper("M38 116 C34 80 68 58 100 60 C134 58 166 82 162 118 C160 150 130 166 100 166 C68 166 40 148 38 116Z", mitte, aussen, null) +
    `<path d="M58 112 C58 84 80 70 104 72 C98 84 78 90 58 112Z" fill="${innen}"/>` +
    streifen(["M100 60 C112 70 140 74 152 96", "M44 134 Q58 152 78 158", "M156 134 Q142 152 122 158", "M100 60 Q84 66 70 80"], ader, 3.6, 0.8) +
    gesicht(102, 120, 1.05, tinte)
  );
}

function kopfsalat(hoehe: number, blattFarben: [string, string, string], rippe: string, tinte: string): string {
  const o = 178 - hoehe;
  const [a, b, c] = blattFarben;
  return (
    `<path d="M100 178 C50 178 34 140 36 ${o + 56} C30 ${o + 36} 48 ${o + 16} 62 ${o + 20} C72 ${o - 2} 128 ${o - 2} 138 ${o + 20} C152 ${o + 16} 170 ${o + 36} 164 ${o + 56} C166 140 150 178 100 178Z" fill="${a}"/>` +
    `<path d="M100 178 C62 176 50 142 54 ${o + 66} C48 ${o + 44} 70 ${o + 22} 84 ${o + 30} C92 ${o + 14} 114 ${o + 14} 120 ${o + 30} C136 ${o + 24} 152 ${o + 46} 146 ${o + 66} C150 142 138 176 100 178Z" fill="${b}"/>` +
    `<path d="M100 178 C78 174 68 144 74 ${o + 78} C76 ${o + 54} 124 ${o + 54} 126 ${o + 78} C132 144 122 174 100 178Z" fill="${c}"/>` +
    streifen([`M100 172 L100 ${o + 70}`, `M100 150 Q84 128 82 ${o + 82}`, `M100 150 Q116 128 118 ${o + 82}`, `M46 134 Q44 110 48 ${o + 60}`, `M154 134 Q156 110 152 ${o + 60}`], rippe, 3.6, 0.75) +
    gesicht(100, 130, 1, tinte)
  );
}

const BILDER = {
  mohnsamen:
    koerper("M100 58 C140 54 160 88 154 122 C148 152 118 164 88 158 C58 152 42 124 50 96 C56 74 76 60 100 58Z", "#5B6685", "#434C68", [76, 84, -35], punkte([[120, 78], [138, 100], [66, 132], [92, 146], [136, 134]], 4, "#76819F")) + gesicht(100, 112, 1.1, "#F4F1FF", "#FF9A8C"),
  sesamkorn: koerper("M100 36 C112 52 150 92 150 126 C150 154 128 170 100 170 C72 170 50 154 50 126 C50 92 88 52 100 36Z", "#F7E3B5", "#E3C587", [80, 94, -60]) + gesicht(100, 124, 1.05),
  linse:
    koerper(kreis(100, 112, 72, 54), "#D98A4E", "#B96C35", [62, 86, -30], `<ellipse cx="96" cy="106" rx="50" ry="34" fill="none" stroke="#E8A56E" stroke-width="5"/>`) + gesicht(98, 108, 1),
  heidelbeere:
    koerper(kreis(100, 114, 62), "#5B74C9", "#4054A3", [66, 86, -40]) +
    `<path d="M100 46 L108 58 L122 54 L120 68 L132 76 L116 80 L100 86 L84 80 L68 76 L80 68 L78 54 L92 58Z" fill="#34458C"/><ellipse cx="100" cy="69" rx="12" ry="6.5" fill="#23306A"/>` +
    gesicht(100, 122, 1.1, "#1B2550", "#FF9FB0"),
  himbeere:
    ([[70, 78], [100, 74], [130, 78], [56, 102], [84, 100], [116, 100], [144, 102], [66, 126], [134, 126], [100, 124], [82, 148], [118, 148], [100, 164]] as [number, number][])
      .map(([x, y]) => `<circle cx="${x + 2}" cy="${y + 2}" r="20" fill="#C22B55"/><circle cx="${x}" cy="${y}" r="18" fill="#E8476F"/><circle cx="${x - 6}" cy="${y - 7}" r="4" fill="#fff" opacity="0.4"/>`)
      .join("") +
    blatt(100, 64, 8, 0.9) + blatt(100, 64, 172, 0.9) + blatt(100, 64, -52, 0.7) + stiel("M100 62 Q100 48 106 40", "#4C8C48", 6) +
    `<ellipse cx="100" cy="122" rx="38" ry="22" fill="#E8476F"/>` + gesicht(100, 118, 1, "#5A0F28", "#FFC2C2"),
  kirsche:
    stiel("M66 98 Q78 50 124 34", "#6B8E3D", 6) + stiel("M138 104 Q140 62 124 34", "#6B8E3D", 6) + blatt(124, 36, -4, 1.05) +
    koerper(kreis(140, 134, 36), "#C92F45", "#A01D35", [124, 116, -35], "", 1) +
    koerper(kreis(72, 126, 46), "#E23D50", "#B8253E", [46, 104, -40]) + gesicht(72, 130, 0.95, "#4D0B1A", "#FFB3A8"),
  erdbeere:
    koerper("M100 60 C132 46 168 62 164 98 C160 134 124 172 100 176 C76 172 40 134 36 98 C32 62 68 46 100 60Z", "#F0504F", "#C93340", [56, 82, -45],
      `<g fill="#FFD98A">${([[74, 78], [126, 78], [100, 88], [52, 104], [148, 104], [66, 142], [134, 142], [100, 158], [86, 164], [114, 164]] as [number, number][]).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="4.2"/>`).join("")}</g>`) +
    blatt(100, 58, 14, 0.95) + blatt(100, 58, 166, 0.95) + blatt(100, 60, 58, 0.62) + blatt(100, 60, 122, 0.62) + stiel("M100 58 Q98 42 108 34", "#4C8C48", 7) + gesicht(100, 118, 1.05, "#5C1018", "#FFC0B0"),
  feige:
    koerper("M104 30 C110 30 112 40 114 52 C122 76 162 92 160 128 C158 158 130 174 100 174 C70 174 42 158 40 128 C38 92 82 76 92 52 C94 40 98 30 104 30Z", "#8A5AA8", "#694084", [70, 104, -55],
      streifen(["M102 46 Q72 100 78 172", "M104 46 Q132 100 124 172", "M98 60 Q50 104 54 160", "M108 60 Q152 104 148 160"], "#A97BC4", 3.5, 0.7)) + gesicht(100, 130, 1.1, "#2C1040", "#FF9FB0"),
  limette:
    koerper(ZITRONE, "#8CCB4B", "#68A632", [66, 90, -35], punkte([[120, 82], [142, 104], [58, 134], [84, 154], [136, 140], [110, 160]], 2.6, "#6FB038")) + blatt(150, 82, -48, 0.95) + gesicht(98, 118, 1.1, "#23410F"),
  zitrone:
    koerper(ZITRONE, "#FFD93B", "#F0B41E", [66, 90, -35], punkte([[120, 82], [142, 104], [58, 134], [84, 154], [136, 140], [110, 160]], 2.6, "#F2BE28")) + blatt(150, 82, -48, 0.95) + gesicht(98, 118, 1.1),
  pfirsich:
    koerper("M100 58 C122 44 166 56 166 108 C166 150 132 174 100 174 C68 174 34 150 34 108 C34 56 78 44 100 58Z", "#FFB079", "#F28A5C", [60, 84, -45], `<path d="M172 60 C120 70 118 130 150 180 L190 180 L190 60Z" fill="#FF8F6B" opacity="0.5"/>` + streifen(["M100 56 Q88 72 92 92"], "#E67A4E", 4)) + stiel("M100 58 Q100 46 104 40") + blatt(104, 48, -8, 1.05) + gesicht(98, 124, 1.1),
  apfel:
    koerper("M100 64 C124 46 170 56 168 104 C166 146 136 178 116 174 C106 171 94 171 84 174 C64 178 34 146 32 104 C30 56 76 46 100 64Z", "#EB4B4B", "#C4313B", [56, 88, -50]) + `<path d="M80 62 Q100 78 120 62" fill="none" stroke="#B12A35" stroke-width="5" stroke-linecap="round"/>` + stiel("M100 66 Q98 46 106 34") + blatt(104, 48, -12, 1) + gesicht(100, 120, 1.1, "#4D0B14", "#FFB8A8"),
  avocado:
    koerper("M100 26 C126 26 130 58 138 80 C146 100 160 112 158 134 C156 162 130 178 100 178 C70 178 44 162 42 134 C40 112 54 100 62 80 C70 58 74 26 100 26Z", "#4E8B45", "#356B34", null) +
    `<path d="M100 38 C118 38 122 64 129 84 C136 102 148 116 146 134 C144 156 124 167 100 167 C76 167 56 156 54 134 C52 116 64 102 71 84 C78 64 82 38 100 38Z" fill="#DDE98A"/><path d="M100 48 C112 48 114 70 121 88 C128 106 138 118 136 134 C134 150 118 158 100 158 C82 158 66 150 64 134 C62 118 72 106 79 88 C86 70 88 48 100 48Z" fill="#EEF4B4"/>` +
    `<circle cx="102" cy="130" r="27" fill="#7A4A2C"/><circle cx="99" cy="127" r="25" fill="#955E3A"/><ellipse cx="88" cy="114" rx="7" ry="4" fill="#fff" opacity="0.4" transform="rotate(-40 88 114)"/>` + gesicht(100, 84, 0.78),
  granatapfel:
    `<path d="M80 58 L76 30 L90 42 L100 26 L110 42 L124 30 L120 58Z" fill="#B92C45"/>` + koerper(kreis(100, 114, 64, 61), "#DB3F55", "#AE2541", [62, 86, -40], `<path d="M150 56 C130 80 134 120 158 150 L190 150 L190 56Z" fill="#F0745F" opacity="0.35"/>`) + gesicht(100, 120, 1.1, "#4A0818", "#FFB3A8"),
  paprika:
    koerper("M100 62 C112 48 134 50 142 58 C170 60 172 96 164 124 C158 154 142 176 126 172 C116 180 84 180 74 172 C58 176 42 154 36 124 C28 96 30 60 58 58 C66 50 88 48 100 62Z", "#F2553D", "#CC3829", [52, 88, -65], streifen(["M74 62 C62 96 66 140 78 172", "M126 62 C138 96 134 140 122 172"], "#D9432F", 5, 0.8)) +
    `<path d="M74 60 Q86 48 98 50 L96 34 Q100 26 112 30 L108 50 Q118 50 128 60 Q100 74 74 60Z" fill="#4C9A4E"/>` + gesicht(100, 116, 1.05, "#52100A", "#FFC0A8"),
  mango:
    koerper("M126 44 C160 54 176 92 162 126 C148 162 106 180 72 166 C38 152 28 116 46 88 C62 62 94 34 126 44Z", "#FFB53E", "#F08A2C", [70, 84, -45], `<path d="M130 30 C120 70 150 110 180 120 L190 30Z" fill="#F0604A" opacity="0.55"/>`) + stiel("M126 46 Q128 36 136 30") + blatt(132, 38, 160, 0.95) + gesicht(100, 116, 1.1),
  banane:
    koerper("M40 48 C46 42 56 44 58 52 C62 92 94 126 150 126 C160 124 170 130 168 140 C164 154 140 166 112 164 C62 160 32 112 36 62 C36 56 37 52 40 48Z", "#FFD84A", "#EDB02A", null, streifen(["M48 62 C54 108 92 146 154 144"], "#F3C033", 4)) +
    `<path d="M37 58 C36 46 38 36 44 32 C52 30 56 36 56 44 L58 54Z" fill="#8A6B32"/><path d="M158 127 C168 126 172 134 168 142 C164 144 158 138 158 127Z" fill="#6E5228"/>` + `<g transform="rotate(38 84 126)">${gesicht(84, 122, 0.78)}</g>`,
  karotte:
    `<path d="M100 60 C84 44 78 26 84 18 C96 26 100 44 100 60Z" fill="#4FA35A"/><path d="M100 60 C116 44 122 26 116 18 C104 26 100 44 100 60Z" fill="#4FA35A"/><path d="M100 62 C92 40 94 16 100 8 C106 16 108 40 100 62Z" fill="#68BB62"/><path d="M96 62 C76 58 62 46 60 36 C76 36 90 46 96 62Z" fill="#3F8E4C"/><path d="M104 62 C124 58 138 46 140 36 C124 36 110 46 104 62Z" fill="#3F8E4C"/>` +
    koerper("M100 54 C128 50 148 64 144 92 C138 130 116 176 104 188 C101 191 98 191 95 188 C84 176 62 130 56 92 C52 64 72 50 100 54Z", "#FF9138", "#E06F20", [74, 74, -40], streifen(["M54 122 L76 124", "M146 130 L122 132", "M76 152 L94 154", "M140 72 L124 74"], "#E67A26", 4)) + gesicht(100, 100, 1),
  papaya:
    koerper("M100 28 C124 28 136 58 148 88 C162 124 146 176 100 178 C54 176 38 124 52 88 C64 58 76 28 100 28Z", "#F0A73A", "#D17F26", null) +
    `<path d="M100 42 C118 42 126 66 136 92 C148 124 134 164 100 166 C66 164 52 124 64 92 C74 66 82 42 100 42Z" fill="#FF8A4C"/><path d="M100 104 C118 104 124 118 122 132 C120 150 112 156 100 156 C88 156 80 150 78 132 C76 118 82 104 100 104Z" fill="#E8622F"/>` +
    punkte([[92, 120], [106, 116], [100, 130], [112, 130], [88, 134], [96, 145], [108, 144]], 5, "#3A2A24") + gesicht(100, 82, 0.85),
  grapefruit:
    koerper(kreis(100, 110, 68), "#FFA04D", "#E97A33", null) + `<circle cx="98" cy="108" r="56" fill="#FFE9D2"/><circle cx="98" cy="108" r="50" fill="#FF7467"/>` +
    streifen(["M98 58 V158", "M48 108 H148", "M63 73 L133 143", "M133 73 L63 143"], "#FFC9BC", 3.6) + `<circle cx="98" cy="110" r="37" fill="#FF7467"/>` + gesicht(98, 108, 1, "#5C1712", "#FFD0C0"),
  maiskolben:
    koerper("M100 22 C130 22 140 70 138 110 C136 148 122 172 100 172 C78 172 64 148 62 110 C60 70 70 22 100 22Z", "#FFD43F", "#EFB024", null,
      `<g fill="#F3BD2C">${[40, 56, 72, 138, 154].flatMap((y, i) => [68, 84, 100, 116, 132].map((x) => `<circle cx="${x + (i % 2) * 8 - 4}" cy="${y}" r="4.6"/>`)).join("")}</g>`) +
    `<path d="M100 186 C60 184 38 146 42 96 C62 112 74 146 100 186Z" fill="#6DB85C"/><path d="M100 186 C140 184 162 146 158 96 C138 112 126 146 100 186Z" fill="#4FA04D"/>` + gesicht(100, 104, 0.92),
  blumenkohl:
    `<path d="M28 108 C18 146 52 184 100 182 C148 184 182 146 172 108 C150 112 50 112 28 108Z" fill="#5FAE5A"/>` +
    ([[62, 84], [138, 84], [100, 66], [48, 108], [152, 108], [80, 74], [122, 74], [100, 108], [74, 116], [126, 116]] as [number, number][]).map(([x, y]) => `<circle cx="${x + 2}" cy="${y + 3}" r="27" fill="#E6DAB8"/><circle cx="${x}" cy="${y}" r="26" fill="#FBF4DF"/>`).join("") +
    `<path d="M26 112 C44 118 66 138 76 180 C42 174 20 146 26 112Z" fill="#7CC46C"/><path d="M174 112 C156 118 134 138 124 180 C158 174 180 146 174 112Z" fill="#4C9A4E"/>` + gesicht(100, 108, 1.05),
  salatkopf: kohl("#5FAE4C", "#A9DB74", "#C8EC98", "#7DBE55", "#24440F"),
  rotkohl: kohl("#6A3A80", "#A262B4", "#BD82CC", "#7D4694", "#2C0F3A"),
  aubergine:
    koerper("M112 58 C134 62 140 82 148 106 C158 142 138 180 100 180 C62 180 42 144 54 108 C62 82 82 54 112 58Z", "#6E4294", "#4F2B70", [72, 104, -62]) +
    `<path d="M80 70 C84 52 100 46 108 46 C108 36 112 26 122 22 C130 24 130 32 124 36 C120 40 120 44 121 48 C132 52 140 64 140 76 C130 70 124 72 120 80 C112 70 104 70 98 78 C94 70 88 68 80 70Z" fill="#4C9A4E"/>` + gesicht(102, 130, 1.1, "#1E0A30", "#FF9FB0"),
  butternusskuerbis:
    koerper("M100 40 C122 40 130 56 130 76 C130 96 156 106 154 138 C152 166 128 180 100 180 C72 180 48 166 46 138 C44 106 70 96 70 76 C70 56 78 40 100 40Z", "#F4BE74", "#DB9A4C", [82, 62, -70], streifen(["M88 44 Q86 90 70 170", "M112 44 Q114 90 130 170"], "#E5AA5E", 4, 0.8)) + stiel("M100 42 Q100 30 108 24", "#7E8E4A", 11) + gesicht(100, 138, 1.1),
  weisskohl: kohl("#8FC47A", "#D6EDB8", "#E9F7D3", "#A6D18C", "#2C4A1B"),
  kokosnuss:
    koerper(kreis(100, 110, 68), "#8A5A3A", "#6A4229", null, streifen(["M44 80 L56 74", "M40 104 L52 100", "M154 146 L164 140", "M140 162 L150 156", "M60 156 L70 162", "M148 74 L158 82"], "#A97750", 4)) +
    `<ellipse cx="98" cy="108" rx="54" ry="52" fill="#fff"/><ellipse cx="100" cy="111" rx="46" ry="44" fill="#EAF3F4"/>` + gesicht(99, 108, 1.1),
  chinakohl: kopfsalat(160, ["#9CCF6E", "#C9E89A", "#F3F8E0"], "#B6D98A", "#2C4A1B"),
  ananas:
    `<g fill="#3F8E4C"><path d="M98 66 C74 58 58 40 58 26 C78 30 94 46 100 62Z"/><path d="M102 66 C126 58 142 40 142 26 C122 30 106 46 100 62Z"/></g><g fill="#5FB45C"><path d="M99 66 C82 46 78 24 84 10 C96 22 102 44 100 66Z"/><path d="M101 66 C118 46 122 24 116 10 C104 22 98 44 100 66Z"/></g>` +
    koerper("M100 58 C134 58 150 84 150 120 C150 158 130 182 100 182 C70 182 50 158 50 120 C50 84 66 58 100 58Z", "#FFC23C", "#E99A26", null, streifen(["M30 100 L110 200", "M30 70 L140 200", "M50 50 L170 190", "M84 48 L176 154", "M120 48 L180 116", "M170 100 L90 200", "M170 70 L60 200", "M150 50 L30 190", "M116 48 L24 154", "M80 48 L20 116"], "#E8A22C", 3.4, 0.75)) +
    `<ellipse cx="100" cy="122" rx="39" ry="23" fill="#FFC23C"/>` + gesicht(100, 118, 1.05),
  honigmelone: stiel("M100 52 Q102 40 114 38", "#7E9A4A", 8) + koerper(kreis(100, 114, 74, 62), "#F8DE6A", "#E3BC40", [56, 86, -35], streifen(["M100 52 Q50 90 62 170", "M100 52 Q150 90 138 170"], "#EBCB50", 4, 0.8)) + gesicht(100, 120, 1.15),
  netzmelone:
    stiel("M100 48 Q102 34 114 34", "#7E9A4A", 8) + koerper(kreis(100, 114, 66), "#D9C58A", "#B9A163", [62, 84, -40], streifen(["M36 90 Q80 70 120 50", "M34 116 Q90 90 146 66", "M40 140 Q70 128 80 116", "M124 100 Q150 90 164 88", "M60 164 Q90 150 104 150", "M130 160 Q150 140 168 116", "M60 60 Q66 100 50 150", "M100 46 Q94 74 104 90", "M136 58 Q148 100 140 160", "M80 176 Q78 160 70 150"], "#F4E8C2", 3.4, 0.9)) + gesicht(100, 120, 1.1),
  roemersalat: kopfsalat(164, ["#4C9A45", "#7CC25C", "#B9E08A"], "#E4F3C4", "#1D3B12"),
  mangold:
    ([[62, -16, "#3C8B47"], [138, 16, "#3C8B47"], [100, 0, "#57AB55"]] as [number, number, string][])
      .map(([x, r, f]) => `<g transform="rotate(${r} 100 190)"><path d="M${x === 100 ? 100 : 100} 120 C64 116 58 74 72 46 C80 28 92 20 100 18 C108 20 120 28 128 46 C142 74 136 116 100 120Z" fill="${f}"/><path d="M100 186 V44 M100 100 L80 78 M100 100 L120 78 M100 76 L84 58 M100 76 L116 58" fill="none" stroke="#E8436B" stroke-width="6" stroke-linecap="round"/><path d="M100 186 V116" stroke="#E8436B" stroke-width="16" stroke-linecap="round"/></g>`)
      .join("") + `<path d="M58 142 Q100 128 142 142 L140 164 Q100 152 60 164Z" fill="#F6E7C8"/><path d="M66 72 C68 44 84 30 100 28 C116 30 132 44 134 72 C132 94 116 100 100 100 C84 100 68 94 66 72Z" fill="#57AB55"/>` + gesicht(100, 72, 0.9, "#12331A"),
  lauchstange:
    `<path d="M88 84 C70 62 48 48 34 22 C62 24 90 44 100 78Z" fill="#3F8E4C"/><path d="M112 84 C130 62 152 48 166 22 C138 24 110 44 100 78Z" fill="#3F8E4C"/><path d="M84 92 C78 56 86 26 100 8 C114 26 122 56 116 92Z" fill="#62B25A"/>` +
    koerper("M78 78 Q100 66 122 78 L124 160 Q122 176 100 176 Q78 176 76 160Z", "#F4F8E4", "#D5E3B8", null, `<path d="M70 60 H130 V96 Q100 112 70 96Z" fill="#A9D681"/>` + streifen(["M88 96 V172", "M112 96 V172"], "#D9E7BE", 3)) + stiel("M90 176 L86 188", "#D8C9A0", 3.4) + stiel("M100 178 V192", "#D8C9A0", 3.4) + stiel("M110 176 L114 188", "#D8C9A0", 3.4) + gesicht(100, 132, 0.74),
  "kleine-wassermelone": melone(58, 54),
  kuerbis:
    `<path d="M92 62 C92 44 98 32 112 28 C120 32 118 40 112 44 C108 50 108 56 110 62Z" fill="#6B8E3D"/>` +
    `<ellipse cx="52" cy="118" rx="36" ry="50" fill="#E06F20"/><ellipse cx="148" cy="118" rx="36" ry="50" fill="#D0621A"/><ellipse cx="74" cy="116" rx="38" ry="56" fill="#F58A2E"/><ellipse cx="126" cy="116" rx="38" ry="56" fill="#E87A24"/><ellipse cx="100" cy="116" rx="34" ry="58" fill="#FF9C40"/><ellipse cx="58" cy="86" rx="12" ry="6" fill="#fff" opacity="0.4" transform="rotate(-50 58 86)"/>` + gesicht(100, 120, 1.05),
  wassermelone: melone(68, 62),
  "grosse-wassermelone": melone(80, 70),
} as const;

export type Bildname = keyof typeof BILDER;

export function svg(name: Bildname): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${BILDER[name]}</svg>`;
}

/** Farbfelder hinter den Bildern. Hell genug für dunklen Text darauf. */
export const FELDER = {
  butter: "#FFE6A6",
  pfirsich: "#FFD5C2",
  rosa: "#FBD3E0",
  mint: "#CDEBC8",
  himmel: "#CBE6F5",
  flieder: "#E0D6F6",
} as const;

/** Bild und Feld je Schwangerschaftswoche. Das Feld wechselt jede Woche und setzt die Frucht gut ab. */
const WOCHEN: Record<number, [Bildname, keyof typeof FELDER]> = {
  4: ["mohnsamen", "butter"],
  5: ["sesamkorn", "mint"],
  6: ["linse", "himmel"],
  7: ["heidelbeere", "pfirsich"],
  8: ["himbeere", "mint"],
  9: ["kirsche", "himmel"],
  10: ["erdbeere", "butter"],
  11: ["feige", "mint"],
  12: ["limette", "rosa"],
  13: ["zitrone", "himmel"],
  14: ["pfirsich", "mint"],
  15: ["apfel", "butter"],
  16: ["avocado", "pfirsich"],
  17: ["granatapfel", "himmel"],
  18: ["paprika", "mint"],
  19: ["mango", "flieder"],
  20: ["banane", "rosa"],
  21: ["karotte", "himmel"],
  22: ["papaya", "flieder"],
  23: ["grapefruit", "mint"],
  24: ["maiskolben", "himmel"],
  25: ["blumenkohl", "pfirsich"],
  26: ["salatkopf", "flieder"],
  27: ["rotkohl", "butter"],
  28: ["aubergine", "mint"],
  29: ["butternusskuerbis", "himmel"],
  30: ["weisskohl", "rosa"],
  31: ["kokosnuss", "butter"],
  32: ["chinakohl", "flieder"],
  33: ["ananas", "himmel"],
  34: ["honigmelone", "rosa"],
  35: ["netzmelone", "mint"],
  36: ["roemersalat", "pfirsich"],
  37: ["mangold", "butter"],
  38: ["lauchstange", "rosa"],
  39: ["kleine-wassermelone", "butter"],
  40: ["kuerbis", "himmel"],
  41: ["wassermelone", "pfirsich"],
  42: ["grosse-wassermelone", "flieder"],
};

export function wochenbild(woche: number): { bild: Bildname; feld: string } {
  const [bild, feld] = WOCHEN[Math.min(42, Math.max(4, woche))];
  return { bild, feld: FELDER[feld] };
}
