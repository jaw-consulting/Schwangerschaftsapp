/**
 * Ungefähres Aussehen von Embryo und Fötus je SSW, als vereinfachte Seitenansicht.
 * SSW 4–9: eine Zeichnung pro Woche. Ab SSW 10: eine Figur, deren Proportionen Woche für Woche mitwachsen.
 * Merkmale und Quellen je Stufe: content/entwicklung/. Nie auf Ruheseite oder Notfallseite zeigen (S-1, S-5).
 */

type P = [number, number];
/** Punkt auf der Körperachse mit Halbmesser. */
type Achse = [number, number, number];

const z = (n: number) => Math.round(n * 10) / 10;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Wert zwischen Stützstellen [Woche, Wert]. */
function verlauf(w: number, stellen: [number, number][]): number {
  if (w <= stellen[0][0]) return stellen[0][1];
  for (let i = 1; i < stellen.length; i++) {
    const [w1, v1] = stellen[i];
    const [w0, v0] = stellen[i - 1];
    if (w <= w1) return mix(v0, v1, (w - w0) / (w1 - w0));
  }
  return stellen[stellen.length - 1][1];
}

function farbmix(a: string, b: string, t: number): string {
  return "#" + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, "0")).join("");
}

/** Weiche geschlossene Kurve durch alle Punkte. */
function rund(ps: P[]): string {
  const n = ps.length;
  let d = `M${z(ps[0][0])} ${z(ps[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [ps[(i - 1 + n) % n], ps[i], ps[(i + 1) % n], ps[(i + 2) % n]];
    d += `C${z(b[0] + (c[0] - a[0]) / 6)} ${z(b[1] + (c[1] - a[1]) / 6)} ${z(c[0] - (e[0] - b[0]) / 6)} ${z(c[1] - (e[1] - b[1]) / 6)} ${z(c[0])} ${z(c[1])}`;
  }
  return d + "Z";
}

/** Umriss eines Schlauchs mit wechselnder Dicke entlang der Achse. */
function schlauch(achse: Achse[]): string {
  const links: P[] = [];
  const rechts: P[] = [];
  achse.forEach(([x, y, r], i) => {
    const v = achse[Math.max(0, i - 1)];
    const n = achse[Math.min(achse.length - 1, i + 1)];
    const l = Math.hypot(n[0] - v[0], n[1] - v[1]) || 1;
    const nx = -(n[1] - v[1]) / l;
    const ny = (n[0] - v[0]) / l;
    links.push([x + nx * r, y + ny * r]);
    rechts.push([x - nx * r, y - ny * r]);
  });
  const kappe = (i: number, j: number): P => {
    const [x, y, r] = achse[i];
    const l = Math.hypot(x - achse[j][0], y - achse[j][1]) || 1;
    return [x + ((x - achse[j][0]) / l) * r, y + ((y - achse[j][1]) / l) * r];
  };
  return rund([kappe(0, 1), ...links, kappe(achse.length - 1, achse.length - 2), ...rechts.reverse()]);
}

function form(d: string, farbe: string, schatten: string, nr: number, dazu = ""): string {
  return `<defs><clipPath id="ID${nr}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${schatten}"/><g clip-path="url(#ID${nr})"><path d="${d}" fill="${farbe}" transform="translate(-5 -5)"/>${dazu}</g>`;
}

const linie = (d: string, farbe: string, breite: number, deck = 1) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${z(breite)}" stroke-linecap="round" stroke-linejoin="round" opacity="${deck}"/>`;
const punkt = (x: number, y: number, r: number, farbe: string, deck = 1) => `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r)}" fill="${farbe}" opacity="${deck}"/>`;

const HAUT = "#F9BFB0";
const HAUT_SCHATTEN = "#EE9C90";
const ADER = "#D9707A";

/** Fruchthöhle als ruhiger Hintergrund. In der dunklen Fassung gedämpft, damit sie nachts nicht blendet. */
const HOEHLE = `<circle cx="100" cy="100" r="98" fill="#F6A99B" opacity="0.38"/><circle cx="100" cy="100" r="88" fill="#FBD0C2" opacity="0.7"/><circle cx="100" cy="100" r="78" fill="#FFE7DC"/>`;
const HOEHLE_DUNKEL = `<circle cx="100" cy="100" r="98" fill="#4A2F2C"/><circle cx="100" cy="100" r="88" fill="#5C3A35"/><circle cx="100" cy="100" r="78" fill="#6E4740"/>`;

/** Segmente (Somiten) entlang des Rückens. */
function segmente(achse: Achse[], von: number, bis: number, seite: 1 | -1, farbe: string): string {
  let aus = "";
  for (let i = von; i < bis; i++) {
    for (const t of [0.15, 0.48, 0.82]) {
      const [a, b] = [achse[i], achse[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, ny] = [(-(b[1] - a[1]) / l) * seite, ((b[0] - a[0]) / l) * seite];
      const [x, y, r] = [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
      aus += linie(`M${z(x + nx * r * 0.5)} ${z(y + ny * r * 0.5)}L${z(x + nx * r * 0.86)} ${z(y + ny * r * 0.86)}`, farbe, 3, 0.75);
    }
  }
  return aus;
}

function keimblase(): string {
  const zotten = Array.from({ length: 26 }, (_, i) => {
    const w = (i / 26) * Math.PI * 2;
    const r = 66 + (i % 3) * 3;
    return punkt(100 + Math.cos(w) * r, 100 + Math.sin(w) * r, 9, i % 2 ? "#EE9C90" : "#F4ADA0");
  }).join("");
  return (
    zotten +
    `<circle cx="100" cy="100" r="65" fill="#F4ADA0"/><circle cx="100" cy="100" r="56" fill="#FFF1E8"/>` +
    linie("M100 40 V56", "#F4ADA0", 14) +
    `<path d="M72 98C64 68 80 56 100 56C120 56 136 68 128 98Z" fill="#CBE6F5" stroke="#9CCBE4" stroke-width="3"/><path d="M72 100C48 128 74 152 100 152C126 152 152 128 128 100Z" fill="#FFE29A" stroke="#F0C25C" stroke-width="3"/>` +
    `<path d="M68 95Q100 88 132 95L132 101Q100 94 68 101Z" fill="#F08078"/><path d="M68 101Q100 94 132 101L132 107Q100 100 68 107Z" fill="#F6B04E"/>`
  );
}

function woche5(): string {
  const d = "M100 34 C122 34 130 52 124 70 C119 84 117 96 119 112 C122 136 118 164 100 168 C82 164 78 136 81 112 C83 96 81 84 76 70 C70 52 78 34 100 34Z";
  const somiten = [86, 98, 110, 122].map((y) => `<rect x="86" y="${y}" width="10" height="9" rx="3" fill="#F08E86"/><rect x="104" y="${y}" width="10" height="9" rx="3" fill="#F08E86"/>`).join("");
  return (
    `<ellipse cx="100" cy="112" rx="62" ry="56" fill="#FFE29A"/><ellipse cx="96" cy="108" rx="52" ry="46" fill="#FFECBB"/>` +
    form(d, HAUT, HAUT_SCHATTEN, 0, linie("M100 78 V146", ADER, 3.4) + `<path d="M100 44 C110 44 112 56 107 66 Q102 74 100 82 Q98 74 93 66 C88 56 90 44 100 44Z" fill="#EE8F88"/>` + somiten)
  );
}

function woche6(): string {
  const a: Achse[] = [[139, 92, 15], [136, 68, 23], [108, 54, 24], [80, 66, 22], [64, 92, 22], [66, 120, 21], [84, 143, 17], [108, 152, 12], [128, 146, 8], [138, 132, 5]];
  return (
    `<circle cx="138" cy="122" r="25" fill="#FFE29A"/><circle cx="135" cy="119" r="19" fill="#FFECBB"/>` +
    `<ellipse cx="101" cy="101" rx="25" ry="23" fill="#F4A79C"/>` + punkt(108, 98, 13, "#E0606A") + punkt(104, 94, 6, "#EE8A90") +
    form(schlauch(a), HAUT, HAUT_SCHATTEN, 0, segmente(a, 3, 8, 1, "#E58A82")) +
    [0, 1, 2].map((i) => linie(`M${112 - i * 9} ${80 + i * 5} q6 3 5 10`, "#E58A82", 4)).join("") +
    `<circle cx="138" cy="72" r="5.5" fill="none" stroke="#D88A88" stroke-width="2.6"/>` +
    `<ellipse cx="79" cy="107" rx="8" ry="10" fill="#FBD0C4" stroke="#EE9C90" stroke-width="2"/><ellipse cx="97" cy="142" rx="7" ry="6" fill="#FBD0C4" stroke="#EE9C90" stroke-width="2"/>`
  );
}

function woche7(): string {
  const a: Achse[] = [[142, 98, 15], [140, 72, 27], [112, 54, 31], [82, 66, 25], [66, 94, 24], [68, 122, 23], [86, 146, 17], [110, 154, 10], [127, 146, 5]];
  return (
    linie("M112 122 Q140 124 156 146", "#F0B8B0", 13) + linie("M112 122 Q140 124 156 146", "#F9D4CC", 6) +
    `<ellipse cx="103" cy="110" rx="26" ry="25" fill="#F6B3A6"/>` + punkt(110, 102, 13, "#E9828A", 0.8) +
    form(schlauch(a), HAUT, HAUT_SCHATTEN, 0, segmente(a, 4, 7, 1, "#E9958C")) +
    punkt(139, 77, 7.5, "#5B4A5E") + punkt(139, 77, 3.4, "#2E2433") + linie("M150 94 q4 1 5 4", "#D98279", 3) + linie("M112 84 q7 2 8 9 M104 90 q6 2 6 8", "#E58A82", 3.6) +
    `<g fill="#FBD0C4" stroke="#EE9C90" stroke-width="2.2"><path d="M76 98 C86 94 96 100 104 106 C116 104 122 114 115 121 C108 128 97 124 94 117 C84 118 74 112 76 98Z"/><path d="M92 138 C102 132 114 136 114 144 C113 152 98 154 92 148Z"/></g>`
  );
}

function woche8(): string {
  const a: Achse[] = [[146, 106, 15], [145, 84, 28], [128, 64, 35], [103, 62, 34], [83, 82, 27], [74, 108, 25], [79, 134, 22], [97, 154, 13], [113, 158, 5]];
  return (
    linie("M112 134 Q142 134 160 152", "#F0B8B0", 13) + linie("M112 134 Q142 134 160 152", "#F9D4CC", 6) +
    `<ellipse cx="104" cy="122" rx="27" ry="27" fill="#F6B3A6"/>` +
    form(schlauch(a), HAUT, HAUT_SCHATTEN, 0) +
    punkt(138, 82, 8, "#4C3D50") + punkt(136, 80, 2.4, "#fff", 0.7) + linie("M155 90 q5 4 1 7 M148 106 q5 1 8 -1", "#D98279", 3) +
    [[110, 100], [106, 105], [113, 106]].map(([x, y]) => punkt(x, y, 3, "#EE9C90")).join("") +
    `<g fill="#FBD0C4" stroke="#EE9C90" stroke-width="2.2"><path d="M80 108 C90 102 102 106 110 112 C124 106 136 114 134 124 C132 134 118 134 110 126 C98 130 80 126 80 108Z"/><path d="M90 144 C100 138 114 140 126 142 C136 144 136 156 126 157 C112 158 94 158 90 144Z"/></g>` +
    linie("M118 119 L130 117 M118 122 L131 123 M117 125 L127 129", "#E58A82", 2.6)
  );
}

function woche9(): string {
  return figur({ w: 9, kopf: 55, dick: 0.6, bauch: 1.16, glied: 0.5, haut: "#F9B7AB", schatten: "#EB9089", auge: "punkt", reife: -0.8, haar: 0, braue: 0 });
}

type Figur = {
  w: number;
  /** Halbmesser des Kopfs. */
  kopf: number;
  /** Dicke von Armen und Beinen. */
  dick: number;
  bauch: number;
  /** Länge von Armen und Beinen. */
  glied: number;
  haut: string;
  schatten: string;
  auge: "punkt" | "zu" | "offen";
  /** Unter 0 = Embryo (vorgewölbte Stirn, tiefe Ohren, Auge seitlich), 0 = frühes Gesicht, 1 = Gesicht eines Neugeborenen. */
  reife: number;
  haar: number;
  braue: number;
};

function figur(f: Figur): string {
  const R = f.kopf;
  const hx = 112;
  const hy = 22 + R;
  const unten = 178;
  const hals = hy + R * 0.72;
  const L = unten - hals;
  const linieF = farbmix(f.schatten, "#C96F68", 0.45);

  // Rumpf: gekrümmter Rücken links, Bauch rechts.
  const b = f.bauch;
  const breit = mix(17, 27, f.dick - 0.55) + 3;
  const rumpf: Achse[] = [
    [hx - R * 0.3, hals - R * 0.35, R * 0.42],
    [hx - R * 0.42 - 6, hals + L * 0.16, breit * 0.92],
    [82, hals + L * 0.42, breit * 1.1 * b],
    [85, hals + L * 0.68, breit * 1.12 * b],
    [96, unten - breit * 0.86, breit * 0.86],
  ];
  const schulter: P = [hx - R * 0.42 + 2, hals + L * 0.2];
  const huefte: P = [98, unten - breit * 0.95];
  const g = f.glied;
  const arm = 9.5 * f.dick + 3;
  const bein = 13.5 * f.dick + 3;

  const glied = (ps: P[], breite: number, haut: string, rand: string) => {
    const d = `M${ps.map((p) => `${z(p[0])} ${z(p[1])}`).join("L")}`;
    return linie(d, rand, breite * 2 + 3) + linie(d, haut, breite * 2 - 0.5);
  };
  const hand = (p: P, r: number, haut: string, rand: string, dreh: number) => {
    // Bis SSW 9 sind die Finger noch kurz und teils verbunden.
    const laenge = f.w < 10 ? 1.3 : 1.75;
    const finger = [-34, -11, 12, 35]
      .map((w) => {
        const a = ((w + dreh) * Math.PI) / 180;
        const ziel: P = [p[0] + Math.cos(a) * r * laenge, p[1] + Math.sin(a) * r * laenge];
        return `M${z(p[0])} ${z(p[1])}L${z(ziel[0])} ${z(ziel[1])}`;
      });
    return finger.map((d) => linie(d, rand, r * 0.78 + 1.6)).join("") + punkt(p[0], p[1], r + 1.3, rand) + finger.map((d) => linie(d, haut, r * 0.62)).join("") + punkt(p[0], p[1], r, haut);
  };
  const fuss = (p: P, r: number, haut: string, rand: string) => {
    const d = `M${z(p[0] - r * 0.35)} ${z(p[1])}L${z(p[0] + r * 1.35)} ${z(p[1] + r * 0.1)}`;
    const zehen = [0, 1, 2].map((i) => punkt(p[0] + r * 2.08 - i * i * 0.6, p[1] - r * 0.42 + i * r * 0.55, r * (0.42 - i * 0.05), haut)).join("");
    return linie(d, rand, r * 1.6 + 3) + zehen + linie(d, haut, r * 1.6 - 0.5);
  };

  const beinPs = (dx: number, dy: number): P[] => [
    [huefte[0] + dx, huefte[1] + dy],
    [huefte[0] + 48 * g + dx, huefte[1] - 22 * g + dy],
    [huefte[0] + 36 * g + dx, huefte[1] + 12 * g + dy],
  ];
  const armPs = (dx: number, dy: number): P[] => [
    [schulter[0] + dx, schulter[1] + dy],
    [schulter[0] + 18 * g + dx, schulter[1] + 25 * g + dy],
    [schulter[0] + 47 * g + dx, schulter[1] + 7 * g + dy],
  ];
  const hinten = farbmix(f.haut, f.schatten, 0.55);

  // Kopf mit Gesicht nach rechts, Kinn zur Brust geneigt.
  const n = mix(0.45, 0.8, f.reife);
  const stirn = mix(1.06, 0.95, f.reife);
  const kopf =
    `M-0.98 0.08C-1.02 -0.62 -0.5 -1 0.04 -1C0.62 -1 ${stirn} -0.62 ${stirn} -0.12C${stirn} 0.02 0.9 0.1 0.89 0.17C${0.92 + 0.06 * n} 0.24 ${0.94 + 0.15 * n} 0.31 ${0.93 + 0.14 * n} 0.39` +
    `C${0.93 + 0.1 * n} 0.46 0.93 0.45 0.91 0.5C1 0.53 1 0.61 0.93 0.64C0.98 0.68 0.95 0.76 0.87 0.78C${0.86 + 0.04 * n} 0.9 ${0.72 + 0.08 * n} ${0.95 + 0.05 * n} ${0.58 + 0.06 * n} ${0.95 + 0.04 * n}C0.36 0.98 0.2 0.92 0 0.88C-0.6 0.84 -0.95 0.6 -0.98 0.08Z`;
  const ohrY = mix(0.52, 0.3, f.reife);
  const augeY = mix(0.26, 0.2, f.reife);
  const embryo = f.reife < 0;
  const augeX = embryo ? 0.64 + 0.18 * f.reife : 0.64;
  const auge =
    f.auge === "punkt"
      ? `<circle cx="${z(augeX * 100) / 100}" cy="${augeY}" r="0.12" fill="#4C3D50"/><circle cx="${z(augeX * 100) / 100 - 0.03}" cy="${augeY - 0.04}" r="0.032" fill="#fff" opacity="0.8"/>`
      : f.auge === "offen"
        ? `<ellipse cx="0.65" cy="${augeY}" rx="0.1" ry="0.115" fill="#3E3440"/><circle cx="0.62" cy="${augeY - 0.05}" r="0.034" fill="#fff"/><path d="M0.49 ${augeY - 0.05}Q0.62 ${augeY - 0.2} 0.79 ${augeY - 0.07}" fill="none" stroke="#7A4A45" stroke-width="0.05" stroke-linecap="round"/>`
        : `<path d="M0.52 ${augeY}Q0.65 ${augeY + 0.11} 0.79 ${augeY + 0.01}" fill="none" stroke="#7A4A45" stroke-width="0.055" stroke-linecap="round"/>`;
  const haar = f.haar
    ? `<path d="M-0.98 0.1C-1.02 -0.62 -0.5 -1 0.04 -1C0.5 -1 0.82 -0.8 0.9 -0.42C0.6 -0.62 0.4 -0.5 0.18 -0.3C0.02 -0.12 -0.05 0.02 -0.18 0.14C-0.35 0.45 -0.55 0.62 -0.72 0.62C-0.88 0.48 -0.97 0.3 -0.98 0.1Z" fill="#8A5A44" opacity="${z(f.haar * 10) / 10}"/>`
    : "";
  const kopfG =
    `<g transform="translate(${hx} ${z(hy)}) rotate(16) scale(${z(R)})">` +
    `<defs><clipPath id="ID9"><path d="${kopf}"/></clipPath></defs><path d="${kopf}" fill="${f.schatten}"/><g clip-path="url(#ID9)"><path d="${kopf}" fill="${f.haut}" transform="translate(-0.09 -0.1)"/>${embryo ? "" : `<circle cx="0.62" cy="0.55" r="0.2" fill="#F0807C" opacity="0.35"/>`}${haar}</g>` +
    `<path d="M0.09 ${ohrY - 0.15}C-0.1 ${ohrY - 0.23} -0.2 ${ohrY - 0.02} -0.08 ${ohrY + 0.1}C-0.02 ${ohrY + 0.2} 0.1 ${ohrY + 0.2} 0.1 ${ohrY + 0.08}" fill="${f.haut}" stroke="${linieF}" stroke-width="0.055" stroke-linecap="round"/>` +
    auge +
    (f.braue ? `<path d="M0.52 ${augeY - 0.24}Q0.66 ${augeY - 0.33} 0.82 ${augeY - 0.24}" fill="none" stroke="#8A5A44" stroke-width="0.05" stroke-linecap="round" opacity="${f.braue}"/>` : "") +
    `<path d="M0.95 0.635Q0.86 0.66 0.78 0.63" fill="none" stroke="${linieF}" stroke-width="0.045" stroke-linecap="round"/></g>`;

  const nabel: P = [80 + breit * b * 0.8, hals + L * 0.62];
  const schnur = `M${z(nabel[0])} ${z(nabel[1])}C${z(nabel[0] + 30)} ${z(nabel[1] - 14)} 146 ${z(nabel[1] + 20)} 164 ${z(nabel[1] - 6)}C172 ${z(nabel[1] - 18)} 168 ${z(nabel[1] - 34)} 178 ${z(nabel[1] - 40)}`;

  return (
    linie(schnur, "#D9A3B4", 9) + linie(schnur, "#F3D3DC", 5.5) + `<path d="${schnur}" fill="none" stroke="#B9778F" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round"/>` +
    glied(beinPs(7, -6), bein * 0.94, hinten, linieF) + fuss([beinPs(7, -6)[2][0], beinPs(7, -6)[2][1]], bein * 0.72, hinten, linieF) +
    glied(armPs(9, -4), arm * 0.94, hinten, linieF) + hand(armPs(9, -4)[2], arm * 0.86, hinten, linieF, -52) +
    form(schlauch(rumpf), f.haut, f.schatten, 1) +
    kopfG +
    glied(beinPs(0, 0), bein, f.haut, linieF) + fuss(beinPs(0, 0)[2], bein * 0.76, f.haut, linieF) +
    punkt(huefte[0], huefte[1], bein + 2.2, f.haut) +
    glied(armPs(0, 0), arm, f.haut, linieF) + punkt(schulter[0], schulter[1], arm + 2.2, f.haut) + hand(armPs(0, 0)[2], arm * 0.92, f.haut, linieF, -40)
  );
}

function foetus(w: number): string {
  const satt = verlauf(w, [[10, 0], [22, 0.35], [28, 0.7], [40, 1]]);
  return figur({
    w,
    kopf: verlauf(w, [[10, 50], [11, 44], [12, 42], [16, 37], [20, 35], [28, 35], [40, 39]]),
    dick: verlauf(w, [[10, 0.55], [14, 0.56], [22, 0.64], [28, 0.78], [34, 0.95], [40, 1.08]]),
    bauch: verlauf(w, [[10, 1.05], [14, 0.95], [24, 0.98], [34, 1.08], [40, 1.14]]),
    glied: verlauf(w, [[10, 0.64], [11, 0.84], [14, 0.98], [20, 1.08], [40, 1.05]]),
    haut: farbmix("#F9BFB0", "#FBC9AE", satt),
    schatten: farbmix("#EE9C90", "#EDA283", satt),
    auge: w < 11 ? "punkt" : w >= 28 && w < 36 ? "offen" : "zu",
    reife: verlauf(w, [[10, -0.4], [11, 0.2], [14, 0.5], [20, 0.85], [28, 1]]),
    haar: w < 22 ? 0 : verlauf(w, [[22, 0.1], [30, 0.25], [40, 0.6]]),
    braue: w < 22 ? 0 : 0.55,
  });
}

const FRUEH: Record<number, () => string> = { 4: keimblase, 5: woche5, 6: woche6, 7: woche7, 8: woche8, 9: woche9 };

/** Ab dieser Woche liegt das Baby in der Zeichnung mit dem Kopf nach unten, wie meist vor der Geburt. */
export const KOPF_UNTEN_AB = 36;

export function babySvg(woche: number, dunkel = false): string {
  const w = Math.min(42, Math.max(4, woche));
  const bild = w < 10 ? FRUEH[w]() : foetus(w);
  const lage = w >= KOPF_UNTEN_AB ? `<g transform="rotate(180 100 100)">${bild}</g>` : bild;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${w === 4 ? "" : dunkel ? HOEHLE_DUNKEL : HOEHLE}${lage}</svg>`;
}
