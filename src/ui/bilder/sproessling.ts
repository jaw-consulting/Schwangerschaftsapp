/** Sprössling, das Maskottchen: ein Samen, der mit der Schwangerschaft wächst (Stufe = Trimester). */

export type Stufe = 1 | 2 | 3;

const TINTE = "#3A2A24";
const SAMEN = "M100 92 C138 88 162 112 160 142 C158 170 132 184 100 184 C68 184 42 170 40 142 C38 112 62 88 100 92Z";

function blatt(x: number, y: number, dreh: number, g: number, farbe: string, ader: string): string {
  return (
    `<g transform="translate(${x} ${y}) rotate(${dreh}) scale(${g})"><path d="M0 0 C8 -24 36 -28 56 -10 C42 12 14 16 0 0Z" fill="${farbe}"/>` +
    `<path d="M5 -1 Q26 -8 44 -8" fill="none" stroke="${ader}" stroke-width="2.6" stroke-linecap="round"/></g>`
  );
}

const TRIEB: Record<Stufe, string> = {
  1: `<path d="M100 96 Q98 80 101 70" fill="none" stroke="#4C9A4E" stroke-width="8" stroke-linecap="round"/>` + blatt(101, 72, -16, 0.72, "#7CC46C", "#57A654") + blatt(101, 72, -146, 0.6, "#5FB45C", "#458F48"),
  2: `<path d="M100 96 Q96 72 101 50" fill="none" stroke="#4C9A4E" stroke-width="8" stroke-linecap="round"/>` + blatt(101, 54, -14, 1.02, "#7CC46C", "#57A654") + blatt(101, 54, -150, 0.92, "#5FB45C", "#458F48"),
  3:
    `<path d="M100 96 Q95 66 101 34" fill="none" stroke="#4C9A4E" stroke-width="8" stroke-linecap="round"/>` +
    blatt(99, 68, 4, 0.98, "#7CC46C", "#57A654") +
    blatt(99, 68, -170, 0.98, "#5FB45C", "#458F48") +
    `<g transform="translate(101 26)">${[0, 72, 144, 216, 288].map((w) => `<ellipse cx="0" cy="-12" rx="8.5" ry="11" fill="#FF9DB5" transform="rotate(${w})"/>`).join("")}<circle r="7" fill="#FFC94A"/></g>`,
};

const AUGEN = {
  wach: `<circle cx="80" cy="136" r="5.6"/><circle cx="120" cy="136" r="5.6"/><circle cx="82" cy="134" r="1.9" fill="#fff"/><circle cx="122" cy="134" r="1.9" fill="#fff"/><path d="M90 146 Q100 157 110 146" fill="none" stroke="${TINTE}" stroke-width="4.2" stroke-linecap="round"/>`,
  froh: `<g fill="none" stroke="${TINTE}" stroke-width="4.4" stroke-linecap="round"><path d="M72 139 Q80 129 88 139"/><path d="M112 139 Q120 129 128 139"/></g><path d="M86 145 Q100 168 114 145Z" fill="${TINTE}" stroke="${TINTE}" stroke-width="3" stroke-linejoin="round"/>`,
};

export type Laune = keyof typeof AUGEN;

/** Nur die Zeichnung ohne <svg>; App-Icon und Startbild (assets/images) zeigen Stufe 2, wach. */
export function sproesslingZeichnung(stufe: Stufe, laune: Laune): string {
  return (
    TRIEB[stufe] +
    `<defs><clipPath id="ID0"><path d="${SAMEN}"/></clipPath></defs><path d="${SAMEN}" fill="#D99A55"/>` +
    `<g clip-path="url(#ID0)"><path d="${SAMEN}" fill="#F5C27C" transform="translate(-8 -7)"/></g>` +
    `<ellipse cx="66" cy="112" rx="12" ry="6" fill="#fff" opacity="0.5" transform="rotate(-35 66 112)"/>` +
    `<ellipse cx="65" cy="150" rx="8.5" ry="5.5" fill="#FF7F6E" opacity="0.6"/><ellipse cx="135" cy="150" rx="8.5" ry="5.5" fill="#FF7F6E" opacity="0.6"/>` +
    `<g fill="${TINTE}">${AUGEN[laune]}</g>`
  );
}

export function sproesslingSvg(stufe: Stufe, laune: Laune): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${sproesslingZeichnung(stufe, laune)}</svg>`;
}
