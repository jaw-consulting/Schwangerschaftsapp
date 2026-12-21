# Prüfbericht Qualität und Test

Rolle "Qualität und Test". Prüft gebaute Aufträge gegen claude/spec.md, claude/auftraege.md, die bestätigten Entscheide in claude/dev-fragen.md und claude/redaktionsleitfaden.md. Ändert keinen App-Code.

Schweregrad: **hoch** = verletzt eine bestätigte Regel zu Sicherheit, Recht oder Sonderfall, vor Test mit Schwangeren beheben. **mittel** = Abweichung von Spec, vor Store-Start beheben. **niedrig** = Schönheitsfehler oder Randfall.

---

## Prüfung 1 (19.12.2026): Auftrag 1 und 2

**Geprüfter Stand:** Branch `auftrag-2-lernpfad` (Commit f0b8091, enthält Auftrag 1). Code gelesen, 40 automatische Tests, Typprüfung und Lint selbst ausgeführt: alle grün. Nicht auf echtem Handy geprüft (Testbuilds fehlen, F13/F14).

**Gesamturteil:** Beide Aufträge sind weitgehend spec-treu. Einstieg, Einwilligung, Wochenseite, Termin ändern, Notfall, Lernpfad mit Sperre, Lektionsablauf ohne Strafe, Punkte ohne Streak, Album und S-1 (Ruheseite, keine Baby-Inhalte, Sperre aller Lernseiten) sind umgesetzt wie bestätigt. 1 Befund hoch, 2 mittel, 6 niedrig.

### Befunde

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-1 | S-5, Leitfaden 5 "Warnzeichen nie als Quiz mit falsch", F17.6 "Warnzeichen-Lektionen nur Karten" | Lektion SSW 13 "Wenn der Bauch wächst" ist als Warnzeichen markiert, hat aber 2 Fragen, u. a. Wahr/Falsch "Leichtes Ziehen kann normal sein". Wer "falsch" wählt, bekommt "Gute Frage, viele denken das." zu einem Warnzeichen-Thema. Die automatische Inhaltsprüfung erlaubt Fragen bei Warnzeichen-Lektionen, die Autorin kann den Fehler also wiederholen. Soll: Prüfung lehnt Fragen bei Warnzeichen-Lektionen ab; Lektion auf Karten umbauen oder Warnzeichen-Teil in eigene Karten-Lektion auslagern. | hoch |
| Q-2 | D-2 "verständlich erklärt", D-1 | Einwilligungstext und Datenschutzseite sagen "wir speichern drei Dinge: Land, Rolle, Geburtstermin". Tatsächlich gespeichert werden zusätzlich Lernfortschritt (welche Wochen bearbeitet) und ggf. "Schwangerschaft beendet" mit Datum. Beides ist Gesundheitsinformation. Soll: Text nennt alles, was gespeichert wird. | mittel |
| Q-3 | D-1/D-3, Text "bleibt nur auf diesem Gerät" | Profil liegt im Schlüsselbund (nur dieses Gerät, korrekt). Der Lernfortschritt liegt als Datei im App-Ordner; dieser wird standardmässig in iCloud- bzw. Google-Backups mitgesichert (Android-Backup ist in app.json nicht abgeschaltet). Die Aussage "nur auf diesem Gerät" stimmt so nicht. Soll: Datei vom Backup ausschliessen oder Text anpassen. | mittel |
| Q-4 | A-6, Auftrag 1 Plausibilität (max. 42+0) | Läuft die Zeit über 42+0 hinaus (Termin bei Eingabe gültig, Wochen vergehen), zeigt die App z. B. "SSW 44+2", im Pfad "SSW 45 ab SSW 45 verfügbar" und "Lektionen entstehen gerade". Auch ab SSW 41 werden gesperrte Wochen über 42 angezeigt. Bis "Baby ist da" (A-6) gebaut ist: ab 42+0 keine weiteren Wochen anzeigen. | niedrig |
| Q-5 | A-2 "ohne Rückstand-Anzeige", F-11 "offene Karten neutral" | Album zeigt immer alle 39 Karten ab SSW 4. Wer in SSW 20 einsteigt, sieht 16 leere Karten vor dem Einstieg. Neutral gestaltet, wirkt aber wie eine Lücke. Siehe Frage 1. | niedrig |
| Q-6 | F-08 "Trimester-Meilensteine" | Trimester-Abzeichen werden still im Hintergrund vergeben, ohne Hinweis oder kleine Gratulation. Man findet sie nur im Album. | niedrig |
| Q-7 | S-7, F15.5 Partner-Rolle | Partner:in sieht auf der Wochenseite und in den Einstellungen "Meine Schwangerschaft hat geendet". Passende Ansprache für die Partner-Rolle fehlt (z. B. "Die Schwangerschaft hat geendet"). | niedrig |
| Q-8 | S-1, D-5 | Nach "Schwangerschaft beendet" sind Einstellungen und Datenschutzseite nicht mehr erreichbar (nur Ruheseite). Löschen geht dort, aber die Datenschutz-Info fehlt. Soll: Link "Datenschutz" auf der Ruheseite. | niedrig |
| Q-9 | F-01 Einstieg | Datum wird als Text "TT.MM.JJJJ" getippt, keine Kalenderauswahl. Auf Android zeigt die Tastatur oft keine Punkte direkt. Fehlerquelle beim ersten Test mit Schwangeren. | niedrig |

### Hinweise ohne Befund
- Lektionen lassen sich per direktem Link auch für ein anderes Land oder die andere Rolle öffnen (nur technisch erreichbar, nicht über die Oberfläche). Bei Partner-Auftrag mitprüfen.
- Ruheseite beginnt mit "Es tut uns sehr leid". Für Fehlgeburt passend, bei einem Abbruch evtl. nicht für alle. Bitte beim Hebammen-Gegenlesen mitprüfen.
- Inhaltsprüfung erzwingt nicht 5–7 Lektionen pro Woche (A-3). Heute 5 pro Woche, ok; bei echten Inhalten beachten.
- Länder-Lektionen: "Deine Vorsorge-Termine" ist für alle Länder und verweist auf eine kommende Länder-Lektion. Ok als Entwurf.

### Nicht geprüft, weil nicht beauftragt
Erinnerungen (A-5, F-09), Konto (A-1), Partner-Verknüpfung (A-4, S-6), Bezahlung (P-1 bis P-5), Suche (F-05), PDFs (F-06), Geburt/Urkunde (A-6, S-2), Mehrlinge (S-4), Risiko-Hinweis (S-8), Daten-Export (D-5), Brief ans Baby (F-13).

### Produktfragen an Jamal (beide mit Ja beantwortet 21.12., in spec.md F-11 und S-5 eingetragen)
1. **Album:** Sollen Karten von Wochen vor dem Einstieg ausgeblendet werden (Empfehlung QA: ja, Album startet bei der Einstiegswoche; frühere Karten erscheinen, sobald man ein früheres Paket freiwillig macht)?
2. **Notruf Österreich** (neu als Q-10, niedrig: AT zeigt heute nur 112): In AT ist 144 die Rettung, 112 der Euro-Notruf. Wie bei CH "144, oder 112" anzeigen (Empfehlung QA: ja)?
