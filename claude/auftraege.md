# Aufträge an den Entwickler

Vom CPO. Nur für Funktionen mit Status "bestätigt" in spec.md. Rückfragen bitte in dev-fragen.md.

## Auftrag 1 (05.12.2026): Einstieg und Wochen-Startseite — erster testbarer Prototyp

**Ziel:** Eine Schwangere (oder Partner:in) öffnet Nestwerk, richtet sich ohne Konto ein und sieht sofort ihre aktuelle Woche. Dieser Stand soll mit 5–10 Erstgebärenden getestet werden (E-7).

**Umfang (spec.md):** F-01, F-02, A-1, A-2 (nur Startwoche), S-3, D-1, D-2, D-6, S-5 (Notfall-Hinweis).

1. **Einstieg ohne Konto (A-1, F-01):**
   - Begrüssung Nestwerk / Kurs Kugelzeit, kurzer Satz zum Nutzen.
   - Einwilligung zur Verarbeitung von Gesundheitsdaten, verständlich (D-2), mit Link Datenschutz. Ohne Einwilligung kein Weiter, aber freundlich erklärt.
   - Land wählen: Schweiz, Deutschland, Österreich.
   - Rolle wählen: "Ich bin schwanger" / "Mein:e Partner:in ist schwanger". (Partner-Verknüpfung ist NICHT Teil dieses Auftrags; Partner-Rolle zeigt vorerst dieselbe Wochenseite.)
   - Geburtstermin eingeben ODER ersten Tag der letzten Periode (App rechnet ET = +280 Tage). Plausibilitätsprüfung (nicht in der Vergangenheit/mehr als 42 Wochen).
   - Hinweis "ersetzt keine Beratung durch Ärztin oder Hebamme" (D-6).
2. **Wochen-Startseite (F-02):** aktuelle SSW und Tag (z. B. "SSW 14+3"), Trimester, Baby-Grösse mit Vergleich (Frucht/Gegenstand) und ungefähre Länge/Gewicht, kurzer Wochenüberblick (2–3 Sätze), Platzhalter für "Wochenpaket" und Button "Lektion starten" (noch ohne Lektionen, z. B. "bald verfügbar").
3. **Termin ändern (S-3):** In Einstellungen Geburtstermin jederzeit änderbar; Woche wird neu berechnet.
4. **Notfall (S-5):** Gut auffindbarer Bereich "Warnzeichen & Notfall" mit Notrufnummer je Land (CH 144, DE/AT 112) und Satz "Bei Blutungen, starken Schmerzen, Fruchtwasserabgang oder weniger Kindsbewegungen sofort Ärztin/Hebamme oder Notruf".
5. **Daten (D-1, D-5):** Nur Land, Rolle, Termin lokal bzw. minimal speichern. Einstellung "Alle Daten löschen".
6. **Inhalte nicht im Code:** Wochentexte und Baby-Grössen für SSW 4–42 kommen aus einer Inhaltsquelle (Tabelle/CMS, deine Wahl), mit Feldern Land (CH/DE/AT/alle), "geprüft von", "geprüft am". Platzhalter-Inhalte sind ok, klar als Entwurf markiert.

**Nicht in diesem Auftrag:** Lektionen, Partner-Verknüpfung, Konto, Bezahlung, Erinnerungen, Album, Brief ans Baby, Fehlgeburt-Ablauf (S-1, kommt mit Auftrag zur Fortschrittslogik).

**Ton:** "du", ruhig, nicht belehrend, keine Gewichts-Ermahnungen.

**Fertig, wenn:** Einstieg und Wochenseite laufen auf iOS und Android (Testbuild oder Expo Go), Termin änderbar, Daten löschbar, Notfallbereich erreichbar. Bitte kurze Notiz in diesem Dokument + Nachricht an den CPO.

**Notiz Entwickler (05.12.2026): umgesetzt, Gerätetest offen.**
- Code auf Branch `auftrag-1-einstieg-wochenseite` (baut auf `setup/grundgeruest` auf), noch nicht auf main.
- Umgesetzt: Einstieg in 5 Schritten (Begrüssung, Einwilligung mit "Nicht jetzt"-Erklärung, Land, Rolle, Termin oder Periode mit Prüfung), Hinweis "ersetzt keine Beratung", Wochenseite (SSW+Tag, Trimester, Tage bis Termin, Baby-Grösse mit Vergleich und Mass, Überblick, Entwurf-Vermerk, Wochenpaket-Platzhalter), Termin ändern, "Warnzeichen & Notfall" mit Anruf-Knopf (auch schon im Einstieg erreichbar), "Alle Daten löschen".
- Inhalte: `content/wochen.json` (SSW 4–42) und `content/laender.json`, mit Land, Status, "geprüft von/am". Alles als Entwurf markiert; Wochentexte sind Platzhalter, Baby-Grössen Richtwerte.
- Daten: nur Land, Rolle, Termin und Zeitpunkt der Einwilligung, verschlüsselt auf dem Gerät.
- Geprüft: 18 automatische Tests, Typprüfung, Lint; App baut für iOS und Android; kompletter Ablauf im Browser durchgeklickt.
- Offen: Test auf echten Handys braucht Konten bei Expo/Apple/Google und die App-Kennung (dev-fragen.md F13, F14). Kleine Entscheide zur Bestätigung in F15.
