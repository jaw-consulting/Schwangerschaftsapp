# Spezifikation Schwangerschaftsapp

Gepflegt vom CPO. Hier steht nur, was Jamal bestätigt hat.
Status pro Funktion: `entwurf` | `bestätigt`. Der Entwickler baut nur `bestätigt`.

## Produktidee (Ausgangslage, noch nicht bestätigt)
Gamifizierter Schwangerschaftsbegleiter im Stil von Duolingo: Schritt für Schritt durch die Schwangerschaft,
für Einzelpersonen und Paare. Pro Schwangerschaftswoche: Grösse des Babys, Ernährung (empfohlen/meiden),
Bewegung (gut/nicht gut), Ratgeber-PDFs. Abschluss mit Gratulation und Belohnung. Danach vergünstigte
Folgekurse ("DLC", Abo/Miete): Wochenbett/Rückbildung, Erziehung, Ernährung usw. Mehrere "Kurse" in einer App,
zwischen denen man wechseln kann (wie Sprachen bei Duolingo).

## 1. Zielgruppe — bestätigt (04.12.2026)
- **Hauptnutzerin:** die Schwangere, Fokus auf **Erstgebärende** (grösster Lernbedarf). Mehrgebärende können die App nutzen, werden aber nicht gezielt angesprochen.
- **Paare:** Partner:in hat ein eigenes Konto mit **eigenen Lektionen** (Partner-Perspektive), verbunden mit der Schwangeren; gemeinsamer Fortschritt sichtbar.
- **Einzelpersonen:** voll nutzbar ohne Partner:in.
- **Startmarkt:** **DACH** (Schweiz, Deutschland, Österreich), Sprache Deutsch. Länderspezifische Inhalte (Vorsorgeplan, Hebammenleistungen, Krankenkasse, Mutterschutz/Elternzeit) müssen **je Land** korrekt sein; Land wird beim Einstieg gewählt.
- **Zeitraum:** Kern ist die Schwangerschaft (ca. 40 Wochen). Danach Folgekurse (Wochenbett/Rückbildung, Erziehung, Ernährung usw.) als eigene, kostenpflichtige Kurse.
- CPO-Hinweis: DACH statt Deutschschweiz erhöht den Inhaltsaufwand (3 Länderfassungen bei rechtlichen/medizinischen Themen). Jamal hat bewusst DACH gewählt.

## 2. Problem — bestätigt (04.12.2026)
Grundlage: claude/recherche-problem.md (CPO-Recherche, von Jamal beauftragt).
1. **Unsicherheit statt Wissenslücke:** Erstgebärende sorgen sich häufiger und suchen fast täglich Infos. Google und Foren liefern widersprüchliche oder Angst machende Antworten (Horrorgeschichten). Online-Infos gehen mit mehr Angst einher.
2. **Vertrauenswürdige, geordnete Infos fehlen:** Bestehende Apps sind passive Feeds mit Werbung, versteckten Bezahlschranken, wiederholten Inhalten und teils belehrendem Ton (Gewicht). Viele werden nach kurzer Zeit gelöscht.
3. **Partner:innen sind aussen vor:** Sie sehen sich als "nur Begleitperson" und bekommen kaum eigene, verständliche Infos.
Annahme (unbelegt, früh testen): Kurze, spielerische Lerneinheiten passend zur Woche verankern Wissen besser und beruhigen eher als Lese-Feeds.

## 3. Kernnutzen — bestätigt (04.12.2026)
- **Nutzenversprechen (bestätigt 04.12.):** "Sicher und gelassen durch die erste Schwangerschaft: täglich 5 Minuten geprüftes Wissen, passend zur Woche, für beide Eltern."
- **Gamification ohne Druck (bestätigt 04.12.):** Belohnungen fürs Lernen; keine Strafe bei Pausen (kein Verlust von Streaks), keine vorwurfsvollen Push-Nachrichten.
- **Abgrenzung (bestätigt 04.12.):** werbefrei; Inhalte fachlich geprüft (Hebamme/Gynäkologie) und mit "geprüft von/am"; Länderfassung CH/DE/AT; eigener Partner-Pfad; ruhiger, nicht belehrender Ton.

## 4. Funktionen — bestätigt (04.12.2026), Details folgen in Abläufe/Sonderfälle
**Plattform (bestätigt 04.12.):** Native Apps für iOS und Android aus einer gemeinsamen Codebasis (Store-Apps, zuverlässige Push-Erinnerungen). Keine reine Web-App.

**MVP-Funktionsliste (Umfang bestätigt 04.12.)**
Status "bestätigt" gilt für den Umfang. Entwickler-Aufträge je Funktion erst, wenn auch Abläufe/Sonderfälle dazu bestätigt sind (in der Tabelle als "bereit für Auftrag" markiert).
| # | Funktion | Status |
|---|----------|--------|
| F-01 | Einstieg: Land (CH/DE/AT), Rolle (Schwangere / Partner:in), Geburtstermin oder letzte Periode | bestätigt (Umfang) |
| F-02 | Wochen-Startseite: aktuelle SSW, Baby-Grösse mit Vergleich, Wochenüberblick | bestätigt (Umfang) |
| F-03 | Lernpfad: pro Woche kurze Lektionen (ca. 5 Min) zu Ernährung, Bewegung, Körper, Vorsorge, Geburtsvorbereitung, Recht/Finanzen je Land | bestätigt (Umfang) |
| F-04 | Lektionstypen: Quiz, Wahr/Falsch, "Essen: okay oder meiden?" zum Wischen, kurze Erklärkarten | bestätigt (Umfang) |
| F-05 | Nachschlagen: Suche "Darf ich ...?" (Lebensmittel, Sport, Medikamenten-Hinweis "frag Arzt") | bestätigt (Umfang) |
| F-06 | Ratgeber-PDFs passend zur Woche | bestätigt (Umfang) |
| F-07 | Partner-Pfad mit eigenen Lektionen + Verknüpfung per Einladung, gemeinsamer Fortschritt | bestätigt (Umfang) |
| F-08 | Belohnungen ohne Druck: Abzeichen, Trimester-Meilensteine, Abschluss mit Gratulation; Preis = persönliche Urkunde für beide Eltern (Babyname, Geburtsdatum) + Rabatt auf Folgekurs | bestätigt (Umfang) |
| F-09 | Sanfte Erinnerungen (Uhrzeit wählbar, abschaltbar, kein Vorwurf) | bestätigt (Umfang) |
| F-10 | Kurs-Übersicht: mehrere Kurse in einer App, Folgekurs-Angebot nach Abschluss | bestätigt (Umfang) |
| — | Nicht im MVP: Community/Forum (Angst durch Horrorgeschichten, Moderationsaufwand), Tracker (Gewicht, Kindsbewegungen, Wehen) | bestätigt |

## 5. Abläufe — in Klärung
- **A-1 Konto (bestätigt 04.12.):** Start ohne Konto möglich. Konto (E-Mail, Apple, Google) erst nötig für Partner-Einladung, Kauf oder Geräte-Wechsel.
- **A-2 Einstieg mitten in der Schwangerschaft (bestätigt 04.12.):** Start in der aktuellen SSW. Frühere Wochen freiwillig nachholbar, ohne "Rückstand"-Anzeige oder Druck.
- **A-3 Tempo (bestätigt 04.12.):** Pro Woche ein Paket mit 5–7 Lektionen, frei im eigenen Tempo. Künftige Wochen gesperrt (Inhalte passen zur Woche).

## 6. Sonderfälle
_offen_

## 7. Datenschutz
_offen_

## 8. Preis
_offen_

## 9. Erfolgsmessung
_offen_
