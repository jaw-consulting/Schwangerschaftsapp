// Setzt die App-Aufnahmen (app-aufnahmen.mjs) zu Store-Bildern zusammen und legt die Bilder für die Landingpage ab.
// Aufruf nach app-aufnahmen.mjs: node marketing/store/bilder.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svg } from "../../src/ui/bilder/fruechte.ts";
import { sproesslingSvg } from "../../src/ui/bilder/sproessling.ts";
import { HELL } from "../../src/ui/farben.ts";

const { chromium } = createRequire(import.meta.url)("playwright");
const hier = path.dirname(fileURLToPath(import.meta.url));
const schriften = path.join(hier, "../../node_modules/@expo-google-fonts");
const base64 = (datei) => fs.readFileSync(datei).toString("base64");
const roh = (name) => `data:image/png;base64,${base64(path.join(hier, "roh", `${name}.png`))}`;
let nr = 0;
const figur = (xml) => xml.replaceAll("ID", `f${nr++}`);

const FOLIEN = [
  { aufnahme: "woche", titel: "Sieh dein Baby Woche für Woche wachsen", feld: "himmel", bild: sproesslingSvg(2, "froh") },
  { aufnahme: "lektion", titel: "Lerne in kleinen Lektionen", feld: "butter", bild: svg("zitrone") },
  { aufnahme: "suche", titel: "Darf ich das? Schlag es kurz nach", feld: "pfirsich", bild: svg("avocado") },
  { aufnahme: "beschwerden", titel: "Was hilft und wann du besser anrufst", feld: "rosa", bild: svg("heidelbeere") },
  { aufnahme: "brief", titel: "Ein Brief ans Baby, Woche für Woche", feld: "himmel", bild: sproesslingSvg(1, "froh") },
  { aufnahme: "pfad", titel: "Geh deinen Weg im eigenen Tempo", feld: "mint", bild: svg("apfel") },
  { aufnahme: "album", titel: "Sammle für jede Woche eine Karte", feld: "flieder", bild: svg("erdbeere") },
  { aufnahme: "einstieg", titel: "Ohne Konto starten, ohne Werbung", feld: "butter", bild: sproesslingSvg(2, "wach") },
];
// Google: Text höchstens 20 % des Bildes, Seitenverhältnis höchstens 2:1.
const FORMATE = {
  apple: { b: 1320, h: 2868, kopf: 590, rand: 96, schrift: 118, schirm: 1128, figur: 350 },
  google: { b: 1080, h: 1920, kopf: 370, rand: 84, schrift: 82, schirm: 912, figur: 250 },
};

const STIL = `
@font-face{font-family:Gabarito;font-weight:700;src:url(data:font/ttf;base64,${base64(path.join(schriften, "gabarito/700Bold/Gabarito_700Bold.ttf"))})}
*{box-sizing:border-box;margin:0}body{font-family:Gabarito;color:${HELL.text};position:relative;overflow:hidden}svg{display:block;width:100%;height:100%}
h1{position:absolute;line-height:1.06;letter-spacing:-.01em;text-wrap:balance;display:flex;align-items:center}
.figur{position:absolute}.schirm{position:absolute;left:50%;transform:translateX(-50%);display:block;box-shadow:0 30px 90px rgba(59,45,51,.22)}`;

const folie = (f, m) => `<style>${STIL}body{width:${m.b}px;height:${m.h}px;background:${HELL.felder[f.feld]}}</style>
<h1 style="left:${m.rand}px;top:0;height:${m.kopf}px;width:${m.b - 2 * m.rand - m.figur * 0.86}px;font-size:${m.schrift}px"><span>${f.titel}</span></h1>
<div class="figur" style="right:${m.rand * 0.7}px;top:${m.kopf - m.figur * 0.9}px;width:${m.figur}px;height:${m.figur}px">${figur(f.bild)}</div>
<img class="schirm" src="${roh(f.aufnahme)}" style="top:${m.kopf}px;width:${m.schirm}px;border-radius:${m.schirm * 0.07}px">`;

const reihe = ["heidelbeere", "erdbeere", "zitrone", "pfirsich", "avocado", "ananas"];
const titelbild = `<style>${STIL}body{width:1024px;height:500px;background:#F2CDD5}</style>
<div class="figur" style="left:76px;top:62px;width:330px;height:330px">${figur(sproesslingSvg(2, "froh"))}</div>
<h1 style="left:440px;top:96px;font-size:92px">Sprössling</h1>
<h1 style="left:442px;top:206px;width:500px;font-size:40px;line-height:1.15">Woche für Woche durch deine Schwangerschaft</h1>
${reihe.map((n, i) => `<div class="figur" style="left:${436 + i * 84}px;top:326px;width:84px;height:84px">${figur(svg(n))}</div>`).join("")}`;

const browser = await chromium.launch();
const seite = await browser.newPage();
const rendern = async (html, b, h, datei) => {
  await seite.setViewportSize({ width: b, height: h });
  await seite.setContent(`<!DOCTYPE html><html lang="de"><meta charset="utf-8"><body>${html}</body></html>`);
  await seite.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  fs.mkdirSync(path.dirname(datei), { recursive: true });
  await seite.screenshot({ path: datei });
};
// Höchstens 8 Bilder für Google, 10 für Apple. Alte Bilder weg, damit nach dem Umordnen keine liegen bleiben.
for (const name of Object.keys(FORMATE)) for (const d of fs.readdirSync(path.join(hier, name))) if (/^\d-/.test(d)) fs.rmSync(path.join(hier, name, d));
for (const [name, m] of Object.entries(FORMATE)) {
  for (const [i, f] of FOLIEN.entries()) await rendern(folie(f, m), m.b, m.h, path.join(hier, name, `${i + 1}-${f.aufnahme}.png`));
}
await rendern(titelbild, 1024, 500, path.join(hier, "google/titelbild.png"));

// Landingpage: Aufnahmen verkleinert als JPEG, Figuren als SVG.
const web = path.join(hier, "../landingpage/bilder");
fs.mkdirSync(web, { recursive: true });
for (const [n, h] of [["woche", 1320], ["lektion-kurz", 930], ["suche", 1320], ["album", 1320], ["beschwerden", 1320], ["brief", 1320], ["partner", 1320]]) {
  await seite.setViewportSize({ width: 660, height: h });
  await seite.setContent(`<body style="margin:0"><img src="${roh(n)}" style="width:660px;display:block">`);
  await seite.evaluate(() => document.images[0].decode());
  await seite.screenshot({ path: path.join(web, `${n}.jpg`), type: "jpeg", quality: 88 });
}
fs.writeFileSync(path.join(web, "sproessling.svg"), sproesslingSvg(2, "froh"));
fs.writeFileSync(path.join(web, "sproessling-wach.svg"), sproesslingSvg(1, "wach"));
for (const n of ["mohnsamen", "heidelbeere", "erdbeere", "limette", "zitrone", "pfirsich", "avocado", "mango", "ananas", "honigmelone"]) fs.writeFileSync(path.join(web, `${n}.svg`), svg(n));
for (const [von, nach] of [["gabarito/700Bold/Gabarito_700Bold.ttf", "gabarito-700.ttf"], ["figtree/400Regular/Figtree_400Regular.ttf", "figtree-400.ttf"], ["figtree/600SemiBold/Figtree_600SemiBold.ttf", "figtree-600.ttf"]]) fs.copyFileSync(path.join(schriften, von), path.join(web, "..", nach));
await browser.close();
