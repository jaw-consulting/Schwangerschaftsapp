// Nimmt Bildschirme aus der echten App auf (Web-Export, iPhone-Grösse 440 x 956, dreifache Auflösung).
// Aufruf: npm run inhalte && npx expo export --platform web --output-dir /tmp/web && node marketing/store/app-aufnahmen.mjs /tmp/web
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");

const wurzel = path.resolve(process.argv[2] ?? "/tmp/web");
const ziel = path.join(path.dirname(fileURLToPath(import.meta.url)), "roh");
const TYP = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf", ".png": "image/png", ".ico": "image/x-icon", ".css": "text/css" };

const server = http.createServer((anfrage, antwort) => {
  let datei = path.join(wurzel, decodeURIComponent(anfrage.url.split("?")[0]));
  if (!datei.startsWith(wurzel) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) datei = path.join(wurzel, "index.html");
  antwort.writeHead(200, { "content-type": TYP[path.extname(datei)] ?? "application/octet-stream" });
  fs.createReadStream(datei).pipe(antwort);
});

const tage = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// Beispielperson: SSW 14 + 2, eingestiegen vor gut zwei Wochen, Pakete von SSW 12 und 13 gemacht.
const am = tage(-5);
const fertig = ["ssw-12-1-das-erste-trimester-endet", "ssw-12-2-folsaeure-kurz-erklaert", "ssw-12-3-bewegung-tut-gut", "ssw-12-4-deine-vorsorge-termine", "ssw-12-5-gefuehle-duerfen-schwanken", "ssw-13-1-kaese-was-geht", "ssw-13-2-fleisch-und-fisch", "ssw-13-3-wenn-der-bauch-waechst", "ssw-13-4-den-beckenboden-kennenlernen", "ssw-13-5-alkohol-und-rauchen", "ssw-14-1-willkommen-im-zweiten-trimester"];
const profil = { version: 1, land: "CH", rolle: "schwanger", termin: tage(280 - (14 * 7 + 2)), einwilligungAm: `${tage(-16)}T10:00:00.000Z`, beendetAm: null, vaterFakten: false };
const fortschritt = { version: 1, lektionen: Object.fromEntries(fertig.map((id) => [id, { am }])), angefangen: {}, karten: [12, 13], abzeichen: { "erste-lektion": am, "erstes-wochenpaket": am, "trimester-2": am }, ungesehen: [] };

// Beispielantworten für den Brief ans Baby. Frage und Woche wie in content/brief.
const briefe = [
  { version: 1, woche: 13, frage: "Was hat dich zuletzt zum Lachen gebracht?", text: "Wir haben den Kinderwagen im Wohnzimmer Probe gefahren. Mit Slalom um den Esstisch.", am: `${tage(-6)}T19:00:00.000Z` },
  { version: 1, woche: 12, frage: "Wie würdest du dich selbst in drei Worten beschreiben?", text: "Neugierig, stur und kitzlig.", am: `${tage(-13)}T19:00:00.000Z` },
];

(async () => {
  fs.mkdirSync(ziel, { recursive: true });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const kontext = await browser.newContext({ viewport: { width: 440, height: 880 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "de-CH", timezoneId: "Europe/Zurich", reducedMotion: "reduce" });
  await kontext.addInitScript(([p, f, b]) => {
    if (localStorage.getItem("installiert")) return;
    localStorage.setItem("installiert", "1");
    localStorage.setItem("app.profil", JSON.stringify(p));
    localStorage.setItem("app.fortschritt.A.0", JSON.stringify(f));
    localStorage.setItem("app.fortschritt", "A:1");
    for (const e of b) localStorage.setItem(`app.brief.${e.woche}`, JSON.stringify(e));
  }, [profil, fortschritt, briefe]);
  const seite = await kontext.newPage();
  const bild = async (name) => {
    await seite.waitForTimeout(700);
    await seite.screenshot({ path: path.join(ziel, `${name}.png`) });
  };
  const sichtbar = (t) => seite.getByText(t, { exact: true }).locator("visible=true").last();

  await seite.goto(url);
  await sichtbar("Kugelzeit").waitFor();
  await bild("woche");
  await seite.goto(`${url}/pfad`);
  await sichtbar("Lernpfad").waitFor();
  await bild("pfad");
  await seite.goto(`${url}/suche`);
  await sichtbar("Darf ich …?").waitFor();
  await sichtbar("Häufig gefragt").waitFor();
  await bild("suche");
  await sichtbar("Beschwerden").click();
  await sichtbar("Sodbrennen").waitFor();
  await bild("beschwerden");
  await seite.goto(`${url}/brief`);
  await sichtbar("Neugierig, stur und kitzlig.").waitFor();
  await bild("brief");
  await seite.goto(`${url}/album`);
  await sichtbar("Wachstumskarten").waitFor();
  await bild("album");
  // Lektion "Rohe Eier" bis zur Rückmeldung auf die erste Wischfrage.
  await seite.goto(`${url}/lektion/ssw-14-3-rohe-eier`);
  for (let i = 0; i < 6 && !(await seite.getByText("Okay oder besser meiden?").count()); i++) {
    await sichtbar("Weiter").click();
    await seite.waitForTimeout(400);
  }
  await sichtbar("Okay").click();
  await bild("lektion");
  // Kürzere Fassung für die Landingpage, damit Frage und Rückmeldung zusammen sichtbar sind.
  await seite.setViewportSize({ width: 440, height: 620 });
  await bild("lektion-kurz");
  await seite.setViewportSize({ width: 440, height: 880 });
  // Wochenseite aus Sicht der Partnerin oder des Partners, für die Landingpage.
  await seite.evaluate(() => localStorage.setItem("app.profil", JSON.stringify({ ...JSON.parse(localStorage.getItem("app.profil")), rolle: "partner" })));
  await seite.goto(url);
  await seite.getByText("Euer Baby ist etwa so gross").locator("visible=true").first().waitFor();
  await bild("partner");
  // Ohne Profil zeigt die App die Willkommensseite.
  await seite.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("installiert", "1");
  });
  await seite.goto(url);
  await sichtbar("Los geht’s").or(seite.getByRole("button").first()).first().waitFor();
  await bild("einstieg");
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
