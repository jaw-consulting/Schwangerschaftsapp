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
```
