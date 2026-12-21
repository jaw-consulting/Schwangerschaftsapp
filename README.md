# Sprössling

Sprössling (erster Kurs: Kugelzeit) – gamifizierter Schwangerschaftsbegleiter (Lernpfad im Stil von Duolingo) für Einzelpersonen und Paare.
Native App für iOS und Android aus einer Codebasis.

## Produkt
- `claude/spec.md` – bestätigte Produktentscheidungen (gepflegt vom CPO)
- `claude/offene-punkte.md` – noch offene Produktfragen
- `claude/dev-fragen.md` – Fragen des Entwicklers an den CPO

Code entsteht nur für Funktionen mit Status "bestätigt".

## Technik
- Expo (React Native, TypeScript), Navigation mit Expo Router (`src/app/`)
- Geplant: Supabase (EU) für Login und Daten, EAS für Store-Builds
- Bildschirme liegen in `src/app/`, übriger Code in `src/`

```bash
npm install
npm start           # Entwicklungsserver (Expo Go oder Simulator)
npm run typecheck
npm run lint
npm test
```

## Inhalte
Alle Inhalte liegen in `content/`, nicht im Code:
- `content/wochen/ssw-XX.json` – Wochenseite und Sammelkarte je SSW
- `content/lektionen/*.json` – eine Datei pro Lektion (Redaktionsleitfaden Abschnitt 2)
- `content/fakten/ssw-XX.json` – je ein Fakt zu Mutter, Vater und Kind pro SSW, mit Quellen (Vater nur auf Wunsch sichtbar)
- `content/laender.json` – Notrufnummern und Hilfsangebote je Land

Die Autorin bearbeitet sie über die Redaktionsoberfläche (`cms/`, Decap CMS): Formulare im Browser, jede Änderung wird ein Commit.
`npm run inhalte` fasst die Dateien für die App zusammen (läuft automatisch vor start, test, typecheck und in EAS-Builds).
`npm test` prüft alle Inhalte und meldet verständlich, was fehlt (z. B. Prüfvermerk, Erklärung, 3 Antworten).

## Daten
Ohne Konto speichert die App nur Land, Rolle, Geburtstermin, Zeitpunkt der Einwilligung, ob Fakten zum Vater erscheinen und ggf. "Schwangerschaft beendet" und, falls eingeschaltet, die Uhrzeit der Erinnerungen. Alles liegt verschlüsselt im Schlüsselbund (`expo-secure-store`, nur dieses Gerät, nicht in Backups), auch der Lernfortschritt. Erinnerungen plant die App lokal ein (`expo-notifications`). Nichts geht an einen Server.
