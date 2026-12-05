# Nestwerk

Nestwerk (erster Kurs: Kugelzeit) – gamifizierter Schwangerschaftsbegleiter (Lernpfad im Stil von Duolingo) für Einzelpersonen und Paare.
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
Wochentexte und Baby-Grössen liegen in `content/wochen.json`, Länderdaten (Notrufnummern) in `content/laender.json`.
Jeder Eintrag hat `land` (alle/CH/DE/AT), `status` (entwurf/geprueft), `geprueftVon` und `geprueftAm`.
Die App prüft die Dateien beim Start (`src/inhalte/quelle.ts`); `npm test` meldet fehlende Wochen oder Prüfvermerke.

## Daten
Ohne Konto speichert die App nur Land, Rolle, Geburtstermin und den Zeitpunkt der Einwilligung, verschlüsselt auf dem Gerät (`expo-secure-store`).
